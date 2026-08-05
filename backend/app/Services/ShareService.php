<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\ActivityLogRepository;
use App\Repositories\NoteRepository;
use App\Repositories\ShareRepository;
use App\Repositories\UserRepository;
use App\Helpers\Sanitizer;
use InvalidArgumentException;

final class ShareService
{
    public function __construct(
        private readonly ShareRepository $shares,
        private readonly NoteRepository $notes,
        private readonly UserRepository $users,
        private readonly NotificationService $notifications,
        private readonly ActivityLogRepository $activity
    ) {
    }

    public function sharedToMe(int $userId): array
    {
        return $this->shares->listSharedToMe($userId);
    }

    public function sharedByMe(int $userId): array
    {
        return $this->shares->listSharedByMe($userId);
    }

    public function share(int $ownerId, int $noteId, string $email, string $permission): array
    {
        $note = $this->notes->findOwned($noteId, $ownerId);
        if ($note === null) {
            throw new InvalidArgumentException('Note not found.', 404);
        }

        $recipient = $this->users->findByEmail(Sanitizer::email($email));
        if ($recipient === null || (int) $recipient['is_active'] !== 1) {
            throw new InvalidArgumentException('User with that email was not found.');
        }

        if ((int) $recipient['id'] === $ownerId) {
            throw new InvalidArgumentException('You cannot share a note with yourself.');
        }

        if (!in_array($permission, ['view', 'edit'], true)) {
            $permission = 'view';
        }

        $existing = $this->shares->findByNoteAndUser($noteId, (int) $recipient['id']);
        if ($existing !== null) {
            $this->shares->updatePermission((int) $existing['id'], $permission);
            $shareId = (int) $existing['id'];
        } else {
            $shareId = $this->shares->create($noteId, $ownerId, (int) $recipient['id'], $permission);
        }

        $this->notifications->create(
            (int) $recipient['id'],
            'share',
            $recipient['name'] . ' shared a note with you',
            "The note \"{$note['title']}\" was shared with you."
                . ($permission === 'edit' ? ' You can edit it.' : ''),
            $noteId
        );

        $this->activity->log($ownerId, 'note.shared', 'note', $noteId, [
            'recipient' => $recipient['email'],
            'permission' => $permission,
        ]);

        return $this->shares->findById($shareId) ?? [];
    }

    public function updatePermission(int $userId, int $shareId, string $permission): array
    {
        $share = $this->shares->findById($shareId);
        if ($share === null || (int) $share['owner_id'] !== $userId) {
            throw new InvalidArgumentException('Share not found.', 404);
        }

        if (!in_array($permission, ['view', 'edit'], true)) {
            throw new InvalidArgumentException('Invalid permission.');
        }

        $this->shares->updatePermission($shareId, $permission);
        $this->activity->log($userId, 'share.permission_updated', 'note', (int) $share['note_id'], [
            'permission' => $permission,
        ]);

        return $this->shares->findById($shareId) ?? [];
    }

    public function revoke(int $userId, int $shareId): void
    {
        $share = $this->shares->findById($shareId);
        if ($share === null || (int) $share['owner_id'] !== $userId) {
            throw new InvalidArgumentException('Share not found.', 404);
        }

        $this->shares->delete($shareId);
        $this->activity->log($userId, 'share.revoked', 'note', (int) $share['note_id']);
    }
}
