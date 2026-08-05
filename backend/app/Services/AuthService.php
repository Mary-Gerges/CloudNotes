<?php

declare(strict_types=1);

namespace App\Services;

use App\Core\JwtHandler;
use App\Repositories\ActivityLogRepository;
use App\Repositories\PasswordResetRepository;
use App\Repositories\UserRepository;
use App\Models\User;
use InvalidArgumentException;
use RuntimeException;

final class AuthService
{
    private array $jwtConfig;

    public function __construct(
        private readonly UserRepository $users,
        private readonly PasswordResetRepository $resets,
        private readonly ActivityLogRepository $activity
    ) {
        $config = require __DIR__ . '/../../config/config.php';
        $this->jwtConfig = $config['jwt'];
    }

    public function register(string $name, string $email, string $password): array
    {
        if ($this->users->findByEmail($email) !== null) {
            throw new InvalidArgumentException('An account with this email already exists.');
        }

        $hash = password_hash($password, PASSWORD_BCRYPT);
        $userId = $this->users->create($name, $email, $hash);

        $this->activity->log($userId, 'auth.register', 'auth', null, ['email' => $email]);

        $user = $this->users->findById($userId);
        $tokens = $this->issueTokens($user);

        return [
            'user'  => (new User($user))->toPublicArray(),
            'tokens' => $tokens,
        ];
    }

    public function login(string $email, string $password): array
    {
        $user = $this->users->findByEmail($email);
        if ($user === null || !password_verify($password, $user['password'])) {
            throw new InvalidArgumentException('Invalid email or password.');
        }

        if ((int) $user['is_active'] !== 1) {
            throw new RuntimeException('Your account has been deactivated. Contact support.', 403);
        }

        $this->users->recordLogin((int) $user['id']);
        $this->activity->log((int) $user['id'], 'auth.login', 'auth', null, ['email' => $email]);

        $tokens = $this->issueTokens($user);

        return [
            'user'  => (new User($user))->toPublicArray(),
            'tokens' => $tokens,
        ];
    }

    public function refresh(string $refreshToken): array
    {
        try {
            $claims = JwtHandler::verify($refreshToken, $this->jwtConfig['secret']);
        } catch (RuntimeException $e) {
            throw new RuntimeException('Invalid or expired refresh token.', 401);
        }

        if (($claims['type'] ?? '') !== 'refresh') {
            throw new RuntimeException('Invalid token type.', 401);
        }

        $user = $this->users->findById((int) $claims['sub']);
        if ($user === null || (int) $user['is_active'] !== 1) {
            throw new RuntimeException('User not found or inactive.', 401);
        }

        return $this->issueTokens($user);
    }

    public function logout(int $userId): void
    {
        $this->activity->log($userId, 'auth.logout', 'auth', null);
    }

    /**
     * @return string raw reset token (stored hashed)
     */
    public function requestPasswordReset(string $email): string
    {
        $user = $this->users->findByEmail($email);
        if ($user === null) {
            // Never reveal whether an email exists.
            return 'sent';
        }

        $token = $this->resets->create($email, 3600);

        // NOTE: In a production deployment, email the token via your mailer.
        // For this project we log it so it can be used in development.
        $this->activity->log(
            (int) $user['id'],
            'auth.password_reset_requested',
            'auth',
            null,
            ['email' => $email]
        );

        error_log('[CloudNotes] Password reset requested for ' . $email . ' — token: ' . $token);

        return $token;
    }

    public function resetPassword(string $email, string $token, string $password): void
    {
        $record = $this->resets->findValid($email, $token);
        if ($record === null) {
            throw new InvalidArgumentException('Invalid or expired reset token.');
        }

        $user = $this->users->findByEmail($email);
        if ($user === null) {
            throw new InvalidArgumentException('Invalid or expired reset token.');
        }

        $this->users->updatePassword((int) $user['id'], password_hash($password, PASSWORD_BCRYPT));
        $this->resets->markUsed((int) $record['id']);
        $this->resets->purgeExpired();

        $this->activity->log((int) $user['id'], 'auth.password_reset', 'auth', null, ['email' => $email]);
    }

    private function issueTokens(array $user): array
    {
        $id = (int) $user['id'];

        $access = JwtHandler::issue(
            [
                'sub'  => $id,
                'type' => 'access',
                'role' => $user['role'],
                'name' => $user['name'],
                'email' => $user['email'],
            ],
            (int) $this->jwtConfig['access_ttl'],
            $this->jwtConfig['secret'],
            $this->jwtConfig['algorithm']
        );

        $refresh = JwtHandler::issue(
            [
                'sub'  => $id,
                'type' => 'refresh',
            ],
            (int) $this->jwtConfig['refresh_ttl'],
            $this->jwtConfig['secret'],
            $this->jwtConfig['algorithm']
        );

        return [
            'access_token'  => $access,
            'refresh_token' => $refresh,
            'token_type'    => 'bearer',
            'expires_in'    => (int) $this->jwtConfig['access_ttl'],
        ];
    }
}
