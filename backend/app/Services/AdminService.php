<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\ActivityLogRepository;
use App\Repositories\FolderRepository;
use App\Repositories\NoteRepository;
use App\Repositories\ShareRepository;
use App\Repositories\TagRepository;
use App\Repositories\UserRepository;
use App\Models\User;
use InvalidArgumentException;
use PDO;

final class AdminService
{
    public function __construct(
        private readonly UserRepository $users,
        private readonly NoteRepository $notes,
        private readonly FolderRepository $folders,
        private readonly TagRepository $tags,
        private readonly ShareRepository $shares,
        private readonly ActivityLogRepository $activity
    ) {
    }

    public function stats(): array
    {
        $weekAgo = date('Y-m-d H:i:s', strtotime('-7 days'));
        $storage = $this->users->storageStats();

        return [
            'users'       => $this->users->countAll(),
            'active_users' => $this->users->countActive(),
            'new_users_7d' => $this->users->countNewSince($weekAgo),
            'notes'       => $this->notes->countAllPlatform(),
            'new_notes_7d' => $this->notes->countNewPlatformSince($weekAgo),
            'folders'     => $this->folders->countAllPlatform(),
            'tags'        => $this->tags->countAllPlatform(),
            'shares'      => $this->shares->countAllPlatform(),
            'activities'  => $this->activity->countAllPlatform(),
            'activities_7d' => $this->activity->countSince($weekAgo),
            'storage'     => [
                'total_bytes' => (int) $storage['total_bytes'],
                'files'       => (int) $storage['files'],
            ],
            'recent_signups' => $this->recentSignups(6),
        ];
    }

    public function users(string $search, int $page, int $perPage): array
    {
        return $this->users->paginateAdmin($search, $page, $perPage);
    }

    public function updateUser(int $adminId, int $targetId, array $data): array
    {
        if ($targetId === $adminId) {
            throw new InvalidArgumentException('You cannot modify your own account from the admin panel.');
        }

        $user = $this->users->findById($targetId);
        if ($user === null) {
            throw new InvalidArgumentException('User not found.', 404);
        }

        if (array_key_exists('is_active', $data)) {
            $this->users->updateAdminStatus($targetId, (bool) $data['is_active']);
        }
        if (array_key_exists('role', $data)) {
            $role = $data['role'] === User::ROLE_ADMIN ? User::ROLE_ADMIN : User::ROLE_USER;
            $this->users->updateAdminRole($targetId, $role);
        }

        $this->activity->log($adminId, 'admin.user_updated', 'user', $targetId, $data);

        return $this->users->findById($targetId) ?? [];
    }

    public function deleteUser(int $adminId, int $targetId): void
    {
        if ($targetId === $adminId) {
            throw new InvalidArgumentException('You cannot delete your own account.');
        }

        $user = $this->users->findById($targetId);
        if ($user === null) {
            throw new InvalidArgumentException('User not found.', 404);
        }

        $this->users->delete($targetId);
        $this->activity->log($adminId, 'admin.user_deleted', 'user', $targetId, [
            'email' => $user['email'],
        ]);
    }

    public function storage(): array
    {
        $limit = 5;

        $stmt = \App\Core\Database::connection()->prepare(
            'SELECT u.id, u.name, u.email, u.avatar, u.storage_limit_bytes,
                    COALESCE(SUM(m.size_bytes), 0) AS used_bytes,
                    COUNT(DISTINCT n.id) AS notes_count
             FROM users u
             LEFT JOIN media m ON m.user_id = u.id
             LEFT JOIN notes n ON n.user_id = u.id AND n.deleted_at IS NULL
             GROUP BY u.id
             ORDER BY used_bytes DESC
             LIMIT :limit'
        );
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->execute();

        $total = $this->users->storageStats();

        return [
            'top_users'  => $stmt->fetchAll(),
            'total_bytes' => (int) $total['total_bytes'],
            'files'       => (int) $total['files'],
        ];
    }

    public function logs(string $action, int $page, int $perPage): array
    {
        return $this->activity->paginateAdmin($action, $page, $perPage);
    }

    private function recentSignups(int $limit): array
    {
        $stmt = \App\Core\Database::connection()->prepare(
            'SELECT id, name, email, role, avatar, is_active, created_at
             FROM users ORDER BY created_at DESC LIMIT :limit'
        );
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->fetchAll();
    }
}
