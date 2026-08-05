<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Core\Database;
use App\Helpers\Str;
use PDO;

final class PasswordResetRepository
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::connection();
    }

    /**
     * Creates a reset record; returns the raw token (hash is stored).
     */
    public function create(string $email, int $ttlSeconds): string
    {
        $token = Str::token(40);
        $hash  = hash('sha256', $token);

        $this->db->prepare(
            "UPDATE password_resets SET used = 1 WHERE email = ? AND used = 0"
        )->execute([$email]);

        $stmt = $this->db->prepare(
            'INSERT INTO password_resets (email, token_hash, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? SECOND))'
        );
        $stmt->execute([$email, $hash, $ttlSeconds]);

        return $token;
    }

    public function findValid(string $email, string $token): ?array
    {
        $stmt = $this->db->prepare(
            'SELECT * FROM password_resets
             WHERE email = ? AND token_hash = ? AND used = 0 AND expires_at > NOW()
             ORDER BY id DESC LIMIT 1'
        );
        $stmt->execute([$email, hash('sha256', $token)]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public function markUsed(int $id): void
    {
        $this->db->prepare('UPDATE password_resets SET used = 1 WHERE id = ?')->execute([$id]);
    }

    public function purgeExpired(): void
    {
        $this->db->exec('DELETE FROM password_resets WHERE expires_at < NOW()');
    }
}
