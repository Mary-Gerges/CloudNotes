<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Repositories\ActivityLogRepository;
use App\Repositories\NoteRepository;
use App\Repositories\NotificationRepository;
use App\Repositories\ShareRepository;
use App\Repositories\UserRepository;
use App\Services\NotificationService;
use App\Services\ShareService;
use App\Validators\ProfileValidator;

final class ShareController extends Controller
{
    private ShareService $service;
    private ProfileValidator $validator;

    public function __construct()
    {
        $this->service = new ShareService(
            new ShareRepository(),
            new NoteRepository(),
            new UserRepository(),
            new NotificationService(new NotificationRepository()),
            new ActivityLogRepository()
        );
        $this->validator = new ProfileValidator();
    }

    public function sharedWithMe(Request $request): void
    {
        $this->handle(function () use ($request) {
            Response::success($this->service->sharedToMe($this->userId($request)), 'Shared notes fetched.');
        });
    }

    public function sharedByMe(Request $request): void
    {
        $this->handle(function () use ($request) {
            Response::success($this->service->sharedByMe($this->userId($request)), 'Notes you shared.');
        });
    }

    public function share(Request $request): void
    {
        $this->handle(function () use ($request) {
            $data = $this->validator->validateShare($request->all());
            $share = $this->service->share(
                $this->userId($request),
                (int) $request->param('id'),
                $data['email'],
                $data['permission']
            );
            Response::success($share, 'Note shared.', 201);
        });
    }

    public function updatePermission(Request $request): void
    {
        $this->handle(function () use ($request) {
            $permission = $request->input('permission', 'view');
            if (!in_array($permission, ['view', 'edit'], true)) {
                Response::error('Permission must be view or edit.', 422);
            }
            $share = $this->service->updatePermission(
                $this->userId($request),
                (int) $request->param('id'),
                $permission
            );
            Response::success($share, 'Permission updated.');
        });
    }

    public function revoke(Request $request): void
    {
        $this->handle(function () use ($request) {
            $this->service->revoke($this->userId($request), (int) $request->param('id'));
            Response::success([], 'Access revoked.');
        });
    }
}
