<?php

declare(strict_types=1);

namespace App\Middleware;

use App\Core\Request;

/**
 * Applies CORS headers and short-circuits preflight OPTIONS requests.
 *
 * This is the single place where CORS headers are emitted. Apache's
 * .htaccess must NOT set Access-Control-Allow-* headers as well, otherwise
 * the response carries duplicated headers which browsers reject.
 */
final class CorsMiddleware
{
    public function handle(Request $request): void
    {
        $config = require __DIR__ . '/../../config/config.php';
        $cors = $config['cors'];

        $origin = $request->header('origin', '');

        $allowedOrigin = '';
        if ($origin !== '' && preg_match($cors['origin_pattern'], $origin)) {
            $allowedOrigin = $origin;
        }

        if ($allowedOrigin !== '') {
            header('Access-Control-Allow-Origin: ' . $allowedOrigin);
            header('Access-Control-Allow-Credentials: true');
            header('Access-Control-Allow-Methods: ' . implode(', ', $cors['allowed_methods']));
            header('Access-Control-Allow-Headers: ' . implode(', ', $cors['allowed_headers']));
            header('Access-Control-Max-Age: ' . $cors['max_age']);
        }

        if ($request->method() === 'OPTIONS') {
            http_response_code(204);
            exit;
        }
    }
}
