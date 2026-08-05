<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\NotificationRepository;

final class NotificationService
{
    public function __construct(private readonly NotificationRepository $notifications)
    {
    }

    public function list(int $userId): array
    {
        return $this->notifications->list($userId);
    }

    public function unreadCount(int $userId): int
    {
        return $this->notifications->unreadCount($userId);
    }

    public function markRead(int $userId, int $notificationId): bool
    {
        $notification = $this->notifications->findOwned($notificationId, $userId);
        if ($notification === null) {
            return false;
        }
        return $this->notifications->markRead($notificationId);
    }

    public function markAllRead(int $userId): bool
    {
        return $this->notifications->markAllRead($userId);
    }

    public function create(int $userId, string $type, string $title, string $message, ?int $referenceId = null): int
    {
        return $this->notifications->create($userId, $type, $title, $message, $referenceId);
    }
}
