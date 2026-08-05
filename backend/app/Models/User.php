<?php

declare(strict_types=1);

namespace App\Models;

final class User extends Model
{
    public const ROLE_USER = 'user';
    public const ROLE_ADMIN = 'admin';

    public function isAdmin(): bool
    {
        return $this->get('role') === self::ROLE_ADMIN;
    }

    public function isActive(): bool
    {
        return (int) $this->get('is_active', 1) === 1;
    }

    public function toPublicArray(): array
    {
        return [
            'id'        => (int) $this->get('id'),
            'name'      => $this->get('name'),
            'email'     => $this->get('email'),
            'role'      => $this->get('role'),
            'avatar'    => $this->get('avatar'),
            'bio'       => $this->get('bio'),
            'is_active' => (int) $this->get('is_active', 1),
            'created_at' => $this->get('created_at'),
        ];
    }
}
