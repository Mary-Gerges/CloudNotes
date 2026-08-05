<?php

declare(strict_types=1);

namespace App\Helpers;

use App\Core\Request;

/**
 * Resolves absolute public URLs for stored files.
 */
final class Url
{
    public static function asset(string $relativePath): string
    {
        $config = require __DIR__ . '/../../config/config.php';
        $base = rtrim($config['app']['url'] ?? '', '/');

        return $base . '/' . ltrim($relativePath, '/');
    }

    public static function fromRequest(Request $request, string $relativePath): string
    {
        $scheme = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' ? 'https' : 'http';
        $host   = $_SERVER['HTTP_HOST'] ?? 'localhost';
        $base   = $scheme . '://' . $host;

        $scriptDir = dirname($_SERVER['SCRIPT_NAME'] ?? '');
        return $base . '/' . trim($scriptDir, '/') . '/' . ltrim($relativePath, '/');
    }
}
