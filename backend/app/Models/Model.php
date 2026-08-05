<?php

declare(strict_types=1);

namespace App\Models;

/**
 * Base domain model. All models are thin data holders so repositories
 * can hydrate them from rows and services can pass them around.
 */
abstract class Model
{
    public function __construct(protected array $attributes = [])
    {
    }

    public static function fromRow(?array $row): ?static
    {
        return $row === null ? null : new static($row);
    }

    public function get(string $key, mixed $default = null): mixed
    {
        return $this->attributes[$key] ?? $default;
    }

    public function set(string $key, mixed $value): void
    {
        $this->attributes[$key] = $value;
    }

    public function has(string $key): bool
    {
        return array_key_exists($key, $this->attributes);
    }

    public function id(): int
    {
        return (int) ($this->attributes['id'] ?? 0);
    }

    public function toArray(): array
    {
        return $this->attributes;
    }

    public function __get(string $key): mixed
    {
        return $this->get($key);
    }
}
