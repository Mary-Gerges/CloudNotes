<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Repositories\ActivityLogRepository;
use App\Repositories\FolderRepository;
use App\Repositories\NoteRepository;
use App\Repositories\ShareRepository;
use App\Repositories\TagRepository;
use App\Repositories\UserRepository;
use App\Services\AdminService;

final class AdminController extends Controller
{
    private AdminService $service;

    public function __construct()
    {
        $this->service = new AdminService(
            new UserRepository(),
            new NoteRepository(),
            new FolderRepository(),
            new TagRepository(),
            new ShareRepository(),
            new ActivityLogRepository()
        );
    }

    public function stats(Request $request): void
    {
        $this->handle(function () use ($request) {
            Response::success($this->service->stats(), 'Platform statistics.');
        });
    }

    public function users(Request $request): void
    {
        $this->handle(function () use ($request) {
            $page = max(1, (int) $request->query('page', 1));
            $perPage = min(50, max(1, (int) $request->query('per_page', 15)));
            $search = (string) $request->query('search', '');

            $result = $this->service->users($search, $page, $perPage);
            Response::success($result['data'], 'Users fetched.', 200, [
                'total'    => $result['total'],
                'page'     => $page,
                'per_page' => $result['per_page'],
            ]);
        });
    }

    public function updateUser(Request $request): void
    {
        $this->handle(function () use ($request) {
            $data = $request->only(['is_active', 'role']);
            $user = $this->service->updateUser($this->userId($request), (int) $request->param('id'), $data);
            Response::success($user, 'User updated.');
        });
    }

    public function deleteUser(Request $request): void
    {
        $this->handle(function () use ($request) {
            $this->service->deleteUser($this->userId($request), (int) $request->param('id'));
            Response::success([], 'User deleted.');
        });
    }

    public function storage(Request $request): void
    {
        $this->handle(function () use ($request) {
            Response::success($this->service->storage(), 'Storage statistics.');
        });
    }

    public function logs(Request $request): void
    {
        $this->handle(function () use ($request) {
            $page = max(1, (int) $request->query('page', 1));
            $perPage = min(100, max(1, (int) $request->query('per_page', 20)));
            $action = (string) $request->query('action', '');

            $result = $this->service->logs($action, $page, $perPage);
            Response::success($result['data'], 'System logs.', 200, [
                'total'    => $result['total'],
                'page'     => $page,
                'per_page' => $result['per_page'],
            ]);
        });
    }
}
