<?php

declare(strict_types=1);

namespace App\Middleware;

use App\Core\Database;
use App\Core\JwtHandler;
use App\Core\Request;
use App\Core\Response;
use RuntimeException;

/**
 * Validates the JWT bearer token and hydrates the authenticated user
 * onto the request attributes.
 */
final class AuthMiddleware
{
    public function handle(Request $request): void
    {
        $config = require __DIR__ . '/../../config/config.php';
        $secret = $config['jwt']['secret'];

        $token = $request->bearerToken();
        if ($token === null) {
            Response::unauthorized('Missing bearer token.');
        }

        try {
            $claims = JwtHandler::verify($token, $secret);
        } catch (RuntimeException $e) {
            Response::unauthorized($e->getMessage());
        }

        $userId = (int) ($claims['sub'] ?? 0);
        if ($userId <= 0) {
            Response::unauthorized('Invalid token subject.');
        }

        $stmt = Database::connection()->prepare(
            'SELECT id, name, email, role, avatar, bio, is_active FROM users WHERE id = ? LIMIT 1'
        );
        $stmt->execute([$userId]);
        $user = $stmt->fetch();

        if (!$user) {
            Response::unauthorized('User no longer exists.');
        }

        if ((int) $user['is_active'] !== 1) {
            Response::forbidden('Your account has been deactivated.');
        }

        $request->setAttribute('user_id', (int) $user['id']);
        $request->setAttribute('user', $user);
        $request->setAttribute('user_role', $user['role']);
    }
}
