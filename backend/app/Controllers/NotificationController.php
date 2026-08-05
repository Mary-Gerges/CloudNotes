<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Repositories\NotificationRepository;
use App\Services\NotificationService;

final class NotificationController extends Controller
{
    private NotificationService $service;

    public function __construct()
    {
        $this->service = new NotificationService(new NotificationRepository());
    }

    public function index(Request $request): void
    {
        $this->handle(function () use ($request) {
            Response::success($this->service->list($this->userId($request)), 'Notifications fetched.');
        });
    }

    public function unreadCount(Request $request): void
    {
        $this->handle(function () use ($request) {
            Response::success(['unread' => $this->service->unreadCount($this->userId($request))], 'Unread count.');
        });
    }

    public function markRead(Request $request): void
    {
        $this->handle(function () use ($request) {
            $this->service->markRead($this->userId($request), (int) $request->param('id'));
            Response::success([], 'Notification marked as read.');
        });
    }

    public function markAllRead(Request $request): void
    {
        $this->handle(function () use ($request) {
            $this->service->markAllRead($this->userId($request));
            Response::success([], 'All notifications marked as read.');
        });
    }
}
