<?php

declare(strict_types=1);

namespace App\Core;

/**
 * Immutable HTTP request value object.
 * Parses the method, URI path, query string, JSON body, headers and files.
 */
final class Request
{
    public const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'];

    private string $method;
    private string $path;
    private array $query;
    private array $body;
    private array $headers;
    private array $files;
    private array $routeParams = [];
    private array $attributes = [];

    public function __construct(string $method, string $path, array $query, array $body, array $headers, array $files)
    {
        $this->method  = strtoupper($method);
        $this->path    = $path;
        $this->query   = $query;
        $this->body    = $body;
        $this->headers = $headers;
        $this->files   = $files;
    }

    public static function capture(): self
    {
        $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
        $path   = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';

        // Strip the script sub-directory so routes match cleanly, e.g.
        // /cloudnotes/backend/public/api/notes -> /api/notes
        $scriptDir = dirname($_SERVER['SCRIPT_NAME'] ?? '');
        if ($scriptDir !== '/' && $scriptDir !== '\\' && str_starts_with($path, $scriptDir)) {
            $path = substr($path, strlen($scriptDir));
        }
        if ($path === '' ) {
            $path = '/';
        }

        $headers = self::collectHeaders();
        $body = self::collectBody($method, $headers);
        $files = self::normalizeFiles($_FILES);

        return new self($method, $path, $_GET, $body, $headers, $files);
    }

    private static function collectHeaders(): array
    {
        $headers = [];
        foreach ($_SERVER as $key => $value) {
            if (str_starts_with($key, 'HTTP_')) {
                $name = str_replace('_', '-', strtolower(substr($key, 5)));
                $headers[$name] = $value;
            }
        }
        if (isset($_SERVER['CONTENT_TYPE'])) {
            $headers['content-type'] = $_SERVER['CONTENT_TYPE'];
        }
        if (isset($_SERVER['CONTENT_LENGTH'])) {
            $headers['content-length'] = $_SERVER['CONTENT_LENGTH'];
        }
        return $headers;
    }

    private static function collectBody(string $method, array $headers): array
    {
        if ($method === 'GET' || $method === 'DELETE') {
            return [];
        }

        $contentType = strtolower($headers['content-type'] ?? '');

        if (str_contains($contentType, 'application/json')) {
            $raw = file_get_contents('php://input');
            $decoded = json_decode($raw ?: '', true);
            return is_array($decoded) ? $decoded : [];
        }

        if (str_contains($contentType, 'application/x-www-form-urlencoded')
            || str_contains($contentType, 'multipart/form-data')) {
            return $_POST;
        }

        // Fallback: try JSON, else raw body as a single field.
        $raw = file_get_contents('php://input');
        $decoded = json_decode($raw ?: '', true);
        if (is_array($decoded)) {
            return $decoded;
        }

        return $raw ? ['raw' => $raw] : [];
    }

    private static function normalizeFiles(array $files): array
    {
        $normalized = [];
        foreach ($files as $key => $file) {
            if (is_array($file['name'] ?? null)) {
                $count = count($file['name']);
                for ($i = 0; $i < $count; $i++) {
                    $normalized[$key][] = [
                        'name'     => $file['name'][$i],
                        'type'     => $file['type'][$i],
                        'tmp_name' => $file['tmp_name'][$i],
                        'error'    => $file['error'][$i],
                        'size'     => $file['size'][$i],
                    ];
                }
            } else {
                $normalized[$key] = $file;
            }
        }
        return $normalized;
    }

    public function method(): string
    {
        return $this->method;
    }

    public function path(): string
    {
        return $this->path;
    }

    public function query(string $key = null, mixed $default = null): mixed
    {
        if ($key === null) {
            return $this->query;
        }
        return $this->query[$key] ?? $default;
    }

    /**
     * Merges JSON body + query params. Returns all input.
     */
    public function all(): array
    {
        return array_merge($this->query, $this->body);
    }

    public function input(string $key, mixed $default = null): mixed
    {
        return $this->body[$key] ?? $this->query[$key] ?? $default;
    }

    public function has(string $key): bool
    {
        return array_key_exists($key, $this->body) || array_key_exists($key, $this->query);
    }

    public function only(array $keys): array
    {
        $data = $this->all();
        $result = [];
        foreach ($keys as $key) {
            if (array_key_exists($key, $data)) {
                $result[$key] = $data[$key];
            }
        }
        return $result;
    }

    public function header(string $name, mixed $default = null): mixed
    {
        $name = strtolower($name);
        return $this->headers[$name] ?? $default;
    }

    public function bearerToken(): ?string
    {
        $header = $this->header('authorization', '');
        if (preg_match('/^Bearer\s+(.+)$/i', $header, $matches)) {
            return trim($matches[1]);
        }
        return null;
    }

    public function ip(): string
    {
        $forwarded = $this->header('x-forwarded-for', '');
        if ($forwarded !== '') {
            $parts = explode(',', (string) $forwarded);
            return trim($parts[0]);
        }
        return $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';
    }

    public function file(string $key): mixed
    {
        return $this->files[$key] ?? null;
    }

    public function setRouteParam(string $key, mixed $value): void
    {
        $this->routeParams[$key] = $value;
    }

    public function param(string $key, mixed $default = null): mixed
    {
        return $this->routeParams[$key] ?? $default;
    }

    public function setAttribute(string $key, mixed $value): void
    {
        $this->attributes[$key] = $value;
    }

    public function attribute(string $key, mixed $default = null): mixed
    {
        return $this->attributes[$key] ?? $default;
    }

    public function userId(): int
    {
        return (int) ($this->attributes['user_id'] ?? 0);
    }

    public function isJson(): bool
    {
        return str_contains(strtolower($this->header('content-type', '')), 'application/json')
            || str_contains($this->header('accept', ''), 'application/json');
    }
}
