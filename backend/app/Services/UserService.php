<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\ActivityLogRepository;
use App\Repositories\UserRepository;
use App\Models\User;
use InvalidArgumentException;

final class UserService
{
    public function __construct(
        private readonly UserRepository $users,
        private readonly ActivityLogRepository $activity
    ) {
    }

    public function profile(int $userId): array
    {
        $user = $this->users->findById($userId);
        if ($user === null) {
            throw new InvalidArgumentException('User not found.', 404);
        }
        return (new User($user))->toPublicArray();
    }

    public function updateProfile(int $userId, string $name, ?string $bio): array
    {
        $this->users->updateProfile($userId, $name, $bio !== null ? mb_substr($bio, 0, 500) : null);
        $this->activity->log($userId, 'profile.updated', 'user', $userId, ['name' => $name]);

        $user = $this->users->findById($userId);
        return (new User($user))->toPublicArray();
    }

    public function changePassword(int $userId, string $currentPassword, string $newPassword): void
    {
        $user = $this->users->findById($userId);
        if ($user === null || !password_verify($currentPassword, $user['password'])) {
            throw new InvalidArgumentException('Current password is incorrect.');
        }

        $this->users->updatePassword($userId, password_hash($newPassword, PASSWORD_BCRYPT));
        $this->activity->log($userId, 'profile.password_changed', 'user', $userId);
    }

    public function updateAvatar(int $userId, array $file): array
    {
        $uploader = new UploadService($this->users, $this->activity);

        $path = $uploader->store(
            $file,
            'avatars',
            maxSize: 2 * 1024 * 1024,
            allowedMime: ['image/jpeg', 'image/png', 'image/webp']
        );

        $this->users->updateAvatar($userId, $path);
        $this->activity->log($userId, 'profile.avatar_updated', 'user', $userId);

        $config = require __DIR__ . '/../../config/config.php';
        $base = rtrim($config['app']['url'], '/');

        return ['avatar' => $base . '/' . $path];
    }
}
