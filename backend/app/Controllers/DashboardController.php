<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Repositories\ActivityLogRepository;
use App\Repositories\FolderRepository;
use App\Repositories\MediaRepository;
use App\Repositories\NoteRepository;
use App\Repositories\ShareRepository;
use App\Repositories\TagRepository;
use App\Repositories\UserRepository;
use App\Services\DashboardService;

final class DashboardController extends Controller
{
    private DashboardService $service;

    public function __construct()
    {
        $this->service = new DashboardService(
            new NoteRepository(),
            new FolderRepository(),
            new ShareRepository(),
            new UserRepository(),
            new ActivityLogRepository(),
            new MediaRepository(),
            new TagRepository()
        );
    }

    public function index(Request $request): void
    {
        $this->handle(function () use ($request) {
            $userId = $this->userId($request);
            $data = [
                'stats'           => $this->service->stats($userId),
                'charts'          => $this->service->charts($userId),
                'analytics'       => $this->service->analytics($userId),
                'storage_by_type' => $this->service->storageByType($userId),
                'personal'        => $this->service->personal($userId),
                'recent_activity' => $this->service->recentActivity($userId),
                'recent_notes'    => $this->service->recentNotes($userId),
            ];
            Response::success($data, 'Dashboard data.');
        });
    }
}
