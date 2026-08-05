<?php

declare(strict_types=1);

/**
 * CloudNotes global application configuration.
 *
 * Returns an associative array consumed by the App container.
 */

return [

    'app' => [
        'name' => 'CloudNotes',
        'env'  => getenv('APP_ENV') ?: 'development',    // development | production
        'debug' => (getenv('APP_DEBUG') ?: 'true') !== 'false',  // set false in production
        'url'  => getenv('APP_URL') ?: 'http://localhost/cloudnotes/backend/public',
        'timezone' => 'UTC',
    ],

    'jwt' => [
        // CHANGE THIS to a long random secret before deploying.
        'secret'       => getenv('JWT_SECRET') ?: 'change-me-to-a-long-random-secret-string',
        'issuer'       => 'cloudnotes',
        'audience'     => 'cloudnotes-web',
        'access_ttl'   => 3600,                   // seconds (1h)
        'refresh_ttl'  => 604800,                 // seconds (7d)
        'algorithm'    => 'HS256',
    ],

    'cors' => [
        'origin_pattern' => '#^https?://(localhost|127\.0\.0\.1)(:\d+)?$#i',
        'allowed_methods' => ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        'allowed_headers' => ['Content-Type', 'Authorization', 'Accept', 'Origin', 'X-Requested-With'],
        'max_age' => 86400,
    ],

    'rate_limit' => [
        // max requests per window for sensitive routes (auth, reset, register)
        'auth_window_seconds' => 60,
        'auth_max_requests'   => 20,
        // generic API limit
        'api_window_seconds'  => 60,
        'api_max_requests'    => 120,
    ],

    'storage' => [
        'upload_dir' => __DIR__ . '/../public/storage/uploads',
        'public_base' => 'storage/uploads',        // URL path relative to public/
        'max_file_size' => 5 * 1024 * 1024,        // 5 MB
        'allowed_mime' => ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'],
    ],
];
