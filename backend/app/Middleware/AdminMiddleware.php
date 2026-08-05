<?php

declare(strict_types=1);

namespace App\Middleware;

use App\Core\Request;
use App\Core\Response;

/**
 * Role authorization gate. Must run after AuthMiddleware.
 * Rejects non-admin users.
 */
final class AdminMiddleware
{
    public function handle(Request $request): void
    {
        $role = $request->attribute('user_role');

        if ($role !== 'admin') {
            Response::forbidden('Admin access required.');
        }
    }
}
