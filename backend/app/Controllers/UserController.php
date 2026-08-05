<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Repositories\ActivityLogRepository;
use App\Repositories\UserRepository;
use App\Services\UserService;
use App\Validators\ProfileValidator;

final class UserController extends Controller
{
    private UserService $service;
    private ProfileValidator $validator;

    public function __construct()
    {
        $this->service   = new UserService(new UserRepository(), new ActivityLogRepository());
        $this->validator = new ProfileValidator();
    }

    public function profile(Request $request): void
    {
        $this->handle(function () use ($request) {
            Response::success($this->service->profile($this->userId($request)), 'Profile.');
        });
    }

    public function updateProfile(Request $request): void
    {
        $this->handle(function () use ($request) {
            $data = $this->validator->validateProfile($request->all());
            $profile = $this->service->updateProfile($this->userId($request), $data['name'], $data['bio']);
            Response::success($profile, 'Profile updated.');
        });
    }

    public function changePassword(Request $request): void
    {
        $this->handle(function () use ($request) {
            $data = $this->validator->validatePassword($request->all());
            $this->service->changePassword(
                $this->userId($request),
                $data['current_password'],
                $data['new_password']
            );
            Response::success([], 'Password changed successfully.');
        });
    }

    public function uploadAvatar(Request $request): void
    {
        $this->handle(function () use ($request) {
            $file = $request->file('avatar');
            if (!is_array($file)) {
                Response::error('No avatar file uploaded.', 422);
            }
            $result = $this->service->updateAvatar($this->userId($request), $file);
            Response::success($result, 'Avatar updated.');
        });
    }
}
