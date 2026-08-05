<?php

declare(strict_types=1);

namespace App\Core;

/**
 * JSON HTTP response helper.
 */
final class Response
{
    public static function json(mixed $data, int $status = 200, array $headers = []): void
    {
        http_response_code($status);

        header('Content-Type: application/json; charset=utf-8');
        foreach ($headers as $name => $value) {
            header($name . ': ' . $value);
        }

        echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        exit;
    }

    public static function success(mixed $data = [], string $message = 'OK', int $status = 200, array $meta = []): void
    {
        $body = [
            'success' => true,
            'message' => $message,
            'data'    => $data,
        ];
        if ($meta !== []) {
            $body['meta'] = $meta;
        }
        self::json($body, $status);
    }

    public static function error(string $message, int $status = 400, mixed $errors = null): void
    {
        $body = [
            'success' => false,
            'message' => $message,
        ];
        if ($errors !== null) {
            $body['errors'] = $errors;
        }
        self::json($body, $status);
    }

    public static function notFound(string $message = 'Resource not found.'): void
    {
        self::error($message, 404);
    }

    public static function unauthorized(string $message = 'Unauthorized.'): void
    {
        self::error($message, 401);
    }

    public static function forbidden(string $message = 'Forbidden.'): void
    {
        self::error($message, 403);
    }

    public static function noContent(): void
    {
        http_response_code(204);
        header('Content-Type: application/json; charset=utf-8');
        echo '{}';
        exit;
    }
}
