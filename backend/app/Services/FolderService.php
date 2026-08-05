<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\ActivityLogRepository;
use App\Repositories\FolderRepository;
use App\Helpers\Sanitizer;
use InvalidArgumentException;

final class FolderService
{
    public function __construct(
        private readonly FolderRepository $folders,
        private readonly ActivityLogRepository $activity
    ) {
    }

    public function tree(int $userId): array
    {
        return $this->folders->tree($userId);
    }

    public function create(int $userId, string $name, ?int $parentId, string $color): array
    {
        $parentId = $this->normalizeParent($userId, $parentId);

        $id = $this->folders->create($userId, $name, $parentId, $this->sanitizeColor($color));
        $this->activity->log($userId, 'folder.created', 'folder', $id, ['name' => $name]);

        return $this->folders->findOwned($id, $userId) ?? [];
    }

    public function update(int $userId, int $folderId, string $name, ?int $parentId, string $color): array
    {
        $folder = $this->folders->findOwned($folderId, $userId);
        if ($folder === null) {
            throw new InvalidArgumentException('Folder not found.', 404);
        }

        $parentId = $this->normalizeParent($userId, $parentId);

        if ($parentId !== null) {
            if ($parentId === $folderId) {
                throw new InvalidArgumentException('A folder cannot be its own parent.');
            }
            if ($this->folders->isDescendantOf($folderId, $parentId)) {
                throw new InvalidArgumentException('Cannot move a folder into its own child.');
            }
        }

        $this->folders->update($folderId, $name, $parentId, $this->sanitizeColor($color));
        $this->activity->log($userId, 'folder.updated', 'folder', $folderId, ['name' => $name]);

        return $this->folders->findOwned($folderId, $userId) ?? [];
    }

    public function delete(int $userId, int $folderId): void
    {
        $folder = $this->folders->findOwned($folderId, $userId);
        if ($folder === null) {
            throw new InvalidArgumentException('Folder not found.', 404);
        }

        $this->folders->delete($folderId);
        $this->activity->log($userId, 'folder.deleted', 'folder', $folderId, ['name' => $folder['name']]);
    }

    private function normalizeParent(int $userId, ?int $parentId): ?int
    {
        if ($parentId === null) {
            return null;
        }
        if ($this->folders->findOwned($parentId, $userId) === null) {
            throw new InvalidArgumentException('Parent folder does not exist.');
        }
        return $parentId;
    }

    private function sanitizeColor(string $color): string
    {
        return preg_match('/^#[0-9a-fA-F]{6}$/', $color) ? strtolower($color) : '#6366f1';
    }
}
