<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\ActivityLogRepository;
use App\Repositories\FolderRepository;
use App\Repositories\NoteRepository;
use App\Repositories\ShareRepository;
use App\Repositories\TagRepository;
use App\Helpers\Sanitizer;
use InvalidArgumentException;

final class NoteService
{
    public function __construct(
        private readonly NoteRepository $notes,
        private readonly FolderRepository $folders,
        private readonly TagRepository $tags,
        private readonly ShareRepository $shares,
        private readonly NotificationService $notifications,
        private readonly ActivityLogRepository $activity
    ) {
    }

    public function list(int $userId, array $filters, int $page, int $perPage): array
    {
        return $this->notes->paginate($userId, $filters, $page, $perPage);
    }

    /**
     * Loads a note if the user owns it or has an active share.
     *
     * @return array{note: array, permission: string|null, owned: bool}
     */
    public function access(int $userId, int $noteId): array
    {
        $note = $this->notes->findOwned($noteId, $userId);
        if ($note !== null) {
            $note['tags'] = $this->notes->tagsForNote($noteId);
            return ['note' => $note, 'permission' => 'edit', 'owned' => true];
        }

        $permission = $this->shares->permissionFor($noteId, $userId);
        if ($permission === null) {
            throw new InvalidArgumentException('Note not found.', 404);
        }

        $note = $this->notes->findAny($noteId);
        if ($note === null || $note['deleted_at'] !== null) {
            throw new InvalidArgumentException('Note not found.', 404);
        }

        $note['tags'] = $this->notes->tagsForNote($noteId);
        $owner = $this->loadOwner((int) $note['user_id']);
        $note['shared_by'] = $owner;

        return ['note' => $note, 'permission' => $permission, 'owned' => false];
    }

    public function create(int $userId, array $data): array
    {
        $folderId = isset($data['folder_id']) ? (int) $data['folder_id'] : null;
        $this->assertFolderOwned($userId, $folderId);

        $content = Sanitizer::text($data['content'] ?? '', 20000);
        $richText = Sanitizer::text($data['rich_text'] ?? '', 500000);

        $noteId = $this->notes->create($userId, [
            'folder_id' => $folderId,
            'title'     => Sanitizer::text($data['title'] ?? '', 255),
            'content'   => $content,
            'rich_text' => $richText,
            'color'     => $this->sanitizeColor($data['color'] ?? '#ffffff'),
            'priority'  => $this->sanitizePriority($data['priority'] ?? 'medium'),
        ]);

        $this->attachValidTags($userId, $noteId, $data['tags'] ?? []);

        $this->activity->log($userId, 'note.created', 'note', $noteId, [
            'title' => Sanitizer::text($data['title'] ?? '', 255),
        ]);

        return $this->loadHydrated($userId, $noteId);
    }

    public function update(int $userId, int $noteId, array $data): array
    {
        $access = $this->access($userId, $noteId);

        if (!$access['owned'] && $access['permission'] !== 'edit') {
            throw new InvalidArgumentException('You only have view access to this note.', 403);
        }

        $update = [];
        if (array_key_exists('title', $data)) {
            $update['title'] = Sanitizer::text($data['title'], 255);
        }
        if (array_key_exists('content', $data)) {
            $update['content'] = Sanitizer::text($data['content'], 20000);
        }
        if (array_key_exists('rich_text', $data)) {
            $update['rich_text'] = Sanitizer::text($data['rich_text'], 500000);
        }

        if ($access['owned']) {
            if (array_key_exists('folder_id', $data)) {
                $folderId = $data['folder_id'] !== null ? (int) $data['folder_id'] : null;
                $this->assertFolderOwned($userId, $folderId);
                $update['folder_id'] = $folderId;
            }
            if (array_key_exists('color', $data)) {
                $update['color'] = $this->sanitizeColor($data['color']);
            }
            if (array_key_exists('priority', $data)) {
                $update['priority'] = $this->sanitizePriority($data['priority']);
            }
            if (array_key_exists('tags', $data)) {
                $this->attachValidTags($userId, $noteId, $data['tags']);
            }
        }

        if ($update !== []) {
            $this->notes->update($noteId, $update);
            $this->activity->log($userId, 'note.updated', 'note', $noteId, ['fields' => array_keys($update)]);

            if ($access['owned']) {
                $this->notifyRecipientsOfUpdate($noteId, $access['note']['title']);
            }
        }

        // Re-fetch through the access path (works for shared-edit too).
        return $this->access($userId, $noteId)['note'];
    }

    public function delete(int $userId, int $noteId): void
    {
        $access = $this->access($userId, $noteId);
        if (!$access['owned']) {
            throw new InvalidArgumentException('You do not have permission to delete this note.', 403);
        }

        $this->notes->softDelete($noteId);
        $this->activity->log($userId, 'note.deleted', 'note', $noteId, ['title' => $access['note']['title']]);
    }

    public function restore(int $userId, int $noteId): array
    {
        $stmt = \App\Core\Database::connection()->prepare(
            'SELECT id, title FROM notes WHERE id = ? AND user_id = ?'
        );
        $stmt->execute([$noteId, $userId]);
        $note = $stmt->fetch();

        if (!$note) {
            throw new InvalidArgumentException('Note not found.', 404);
        }

        $this->notes->restore($noteId);
        $this->activity->log($userId, 'note.restored', 'note', $noteId, ['title' => $note['title']]);

        // Notify share recipients that the note was restored.
        $recipientIds = $this->shares->recipientIds($noteId);
        foreach ($recipientIds as $recipientId) {
            $this->notifications->create(
                $recipientId,
                'note_restored',
                'A note was restored',
                "The note \"{$note['title']}\" was restored by its owner.",
                $noteId
            );
        }

        return $this->loadHydrated($userId, $noteId);
    }

    public function archive(int $userId, int $noteId, bool $archived): array
    {
        $access = $this->access($userId, $noteId);
        if (!$access['owned']) {
            throw new InvalidArgumentException('You do not have permission to modify this note.', 403);
        }

        $this->notes->setArchived($noteId, $archived);
        $this->activity->log($userId, $archived ? 'note.archived' : 'note.unarchived', 'note', $noteId);

        return $this->loadHydrated($userId, $noteId);
    }

    public function togglePin(int $userId, int $noteId): array
    {
        $access = $this->access($userId, $noteId);
        if (!$access['owned']) {
            throw new InvalidArgumentException('You do not have permission to modify this note.', 403);
        }

        $this->notes->togglePin($noteId);
        $this->activity->log($userId, 'note.pin_toggled', 'note', $noteId);

        return $this->loadHydrated($userId, $noteId);
    }

    public function toggleFavorite(int $userId, int $noteId): array
    {
        $access = $this->access($userId, $noteId);
        if (!$access['owned']) {
            throw new InvalidArgumentException('You do not have permission to modify this note.', 403);
        }

        $this->notes->toggleFavorite($noteId);

        // Keep the favorites audit table in sync.
        $favorite = (int) $this->loadHydrated($userId, $noteId)['is_favorite'];
        $db = \App\Core\Database::connection();
        if ($favorite === 1) {
            $db->prepare('INSERT IGNORE INTO favorites (user_id, note_id) VALUES (?, ?)')
                ->execute([$userId, $noteId]);
        } else {
            $db->prepare('DELETE FROM favorites WHERE user_id = ? AND note_id = ?')
                ->execute([$userId, $noteId]);
        }

        $this->activity->log($userId, $favorite ? 'note.favorited' : 'note.unfavorited', 'note', $noteId);

        return $this->loadHydrated($userId, $noteId);
    }

    public function duplicate(int $userId, int $noteId): array
    {
        $access = $this->access($userId, $noteId);
        if (!$access['owned']) {
            throw new InvalidArgumentException('You do not have permission to duplicate this note.', 403);
        }

        $source = $access['note'];
        $newTitle = $source['title'] !== '' ? $source['title'] . ' (copy)' : 'Untitled (copy)';

        $newId = $this->notes->duplicate($noteId, $userId, $newTitle);
        if ($newId === 0) {
            throw new InvalidArgumentException('Note not found.', 404);
        }

        $tagIds = array_map(fn (array $t) => (int) $t['id'], $source['tags'] ?? []);
        $this->notes->attachTags($newId, $tagIds);

        $this->activity->log($userId, 'note.duplicated', 'note', $noteId, ['new_id' => $newId]);

        return $this->loadHydrated($userId, $newId);
    }

    public function move(int $userId, int $noteId, ?int $folderId): array
    {
        $access = $this->access($userId, $noteId);
        if (!$access['owned']) {
            throw new InvalidArgumentException('You do not have permission to move this note.', 403);
        }

        $this->assertFolderOwned($userId, $folderId);
        $this->notes->move($noteId, $folderId);
        $this->activity->log($userId, 'note.moved', 'note', $noteId, ['folder_id' => $folderId]);

        return $this->loadHydrated($userId, $noteId);
    }

    /**
     * Creates (or returns an existing) public share link token.
     *
     * @return array{token: string, note_id: int}
     */
    public function createShareLink(int $userId, int $noteId): array
    {
        $access = $this->access($userId, $noteId);
        if (!$access['owned']) {
            throw new InvalidArgumentException('Only the owner can share this note via link.', 403);
        }

        $token = $access['note']['share_token'] ?? null;
        if ($token === null || $token === '') {
            $token = bin2hex(random_bytes(16));
            $this->notes->setShareToken($noteId, $token);
            $this->activity->log($userId, 'note.share_link_created', 'note', $noteId);
        }

        return ['token' => $token, 'note_id' => $noteId];
    }

    public function revokeShareLink(int $userId, int $noteId): void
    {
        $access = $this->access($userId, $noteId);
        if (!$access['owned']) {
            throw new InvalidArgumentException('Only the owner can revoke this link.', 403);
        }

        $this->notes->setShareToken($noteId, null);
        $this->activity->log($userId, 'note.share_link_revoked', 'note', $noteId);
    }

    /**
     * Read-only payload for anyone holding the public share link.
     */
    public function publicNote(string $token): array
    {
        $note = $this->notes->findByShareToken($token);
        if ($note === null) {
            throw new InvalidArgumentException('Note not found.', 404);
        }

        return [
            'id'         => (int) $note['id'],
            'title'      => $note['title'] ?? '',
            'rich_text'  => $note['rich_text'] ?? '',
            'color'      => $note['color'] ?? '#ffffff',
            'priority'   => $note['priority'] ?? 'medium',
            'updated_at' => $note['updated_at'] ?? null,
            'owner'      => [
                'id'     => (int) $note['user_id'],
                'name'   => $note['owner_name'] ?? '',
                'email'  => $note['owner_email'] ?? '',
                'avatar' => $note['owner_avatar'] ?? null,
            ],
        ];
    }

    private function loadHydrated(int $userId, int $noteId): array
    {
        $note = $this->notes->findOwned($noteId, $userId);
        if ($note === null) {
            throw new InvalidArgumentException('Note not found.', 404);
        }
        $note['tags'] = $this->notes->tagsForNote($noteId);
        return $note;
    }

    private function loadOwner(int $ownerId): array
    {
        $stmt = \App\Core\Database::connection()->prepare(
            'SELECT id, name, email, avatar FROM users WHERE id = ? LIMIT 1'
        );
        $stmt->execute([$ownerId]);
        return $stmt->fetch() ?: [];
    }

    private function assertFolderOwned(int $userId, ?int $folderId): void
    {
        if ($folderId === null) {
            return;
        }
        if ($this->folders->findOwned($folderId, $userId) === null) {
            throw new InvalidArgumentException('Selected folder does not exist.');
        }
    }

    private function attachValidTags(int $userId, int $noteId, array $tagInput): void
    {
        $owned = $this->tags->ownedIds($userId);
        $valid = array_values(array_intersect($owned, Sanitizer::intArray($tagInput)));
        $this->notes->attachTags($noteId, $valid);
    }

    private function notifyRecipientsOfUpdate(int $noteId, string $title): void
    {
        $recipientIds = $this->shares->recipientIds($noteId);
        foreach ($recipientIds as $recipientId) {
            $this->notifications->create(
                $recipientId,
                'share_updated',
                'A shared note was updated',
                "The note \"{$title}\" was updated by its owner.",
                $noteId
            );
        }
    }

    private function sanitizeColor(string $color): string
    {
        return preg_match('/^#[0-9a-fA-F]{6}$/', $color) ? strtolower($color) : '#ffffff';
    }

    private function sanitizePriority(string $priority): string
    {
        return in_array($priority, ['low', 'medium', 'high'], true) ? $priority : 'medium';
    }
}
