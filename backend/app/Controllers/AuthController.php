<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Repositories\ActivityLogRepository;
use App\Repositories\PasswordResetRepository;
use App\Repositories\UserRepository;
use App\Services\AuthService;
use App\Validators\AuthValidator;

final class AuthController extends Controller
{
    private AuthService $service;
    private AuthValidator $validator;

    public function __construct()
    {
        $this->service   = new AuthService(new UserRepository(), new PasswordResetRepository(), new ActivityLogRepository());
        $this->validator = new AuthValidator();
    }

    public function register(Request $request): void
    {
        $this->handle(function () use ($request) {
            $data = $this->validator->validateRegister($request->all());
            $result = $this->service->register($data['name'], $data['email'], $data['password']);
            Response::success($result, 'Account created successfully.', 201);
        });
    }

    public function login(Request $request): void
    {
        $this->handle(function () use ($request) {
            $data = $this->validator->validateLogin($request->all());
            $result = $this->service->login($data['email'], $data['password']);
            Response::success($result, 'Welcome back!');
        });
    }

    public function refresh(Request $request): void
    {
        $this->handle(function () use ($request) {
            $data = $this->validator->validateRefresh($request->all());
            $tokens = $this->service->refresh($data['refresh_token']);
            Response::success($tokens, 'Token refreshed.');
        });
    }

    public function logout(Request $request): void
    {
        $this->handle(function () use ($request) {
            $this->service->logout($this->userId($request));
            Response::success([], 'Logged out successfully.');
        });
    }

    public function me(Request $request): void
    {
        $this->handle(function () use ($request) {
            Response::success($this->user($request), 'Authenticated user.');
        });
    }

    public function forgotPassword(Request $request): void
    {
        $this->handle(function () use ($request) {
            $data = $this->validator->validateForgotPassword($request->all());
            $token = $this->service->requestPasswordReset($data['email']);

            Response::success(
                [
                    // Returned in development so the flow can be completed
                    // without a real mail server. Remove in production.
                    'reset_token' => $token,
                ],
                'If that email exists, a reset link has been generated.'
            );
        });
    }

    public function resetPassword(Request $request): void
    {
        $this->handle(function () use ($request) {
            $data = $this->validator->validateResetPassword($request->all());
            $this->service->resetPassword($data['email'], $data['token'], $data['password']);
            Response::success([], 'Password has been reset. You can now log in.');
        });
    }
}
