<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Core\Database;
use App\Models\User;
use PDO;

final class UserRepository
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::connection();
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare('SELECT * FROM users WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public function findByEmail(string $email): ?array
    {
        $stmt = $this->db->prepare('SELECT * FROM users WHERE email = ? LIMIT 1');
        $stmt->execute([$email]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public function searchByEmail(string $email, int $excludeId): array
    {
        $stmt = $this->db->prepare(
            'SELECT id, name, email, avatar FROM users
             WHERE email LIKE :term AND id <> :id AND is_active = 1
             ORDER BY name LIMIT 10'
        );
        $stmt->execute([':term' => '%' . $email . '%', ':id' => $excludeId]);
        return $stmt->fetchAll();
    }

    public function create(string $name, string $email, string $passwordHash, string $role = User::ROLE_USER): int
    {
        $stmt = $this->db->prepare(
            'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)'
        );
        $stmt->execute([$name, $email, $passwordHash, $role]);
        return (int) $this->db->lastInsertId();
    }

    public function updateProfile(int $id, string $name, ?string $bio): bool
    {
        $stmt = $this->db->prepare('UPDATE users SET name = ?, bio = ? WHERE id = ?');
        return $stmt->execute([$name, $bio, $id]);
    }

    public function updatePassword(int $id, string $passwordHash): bool
    {
        $stmt = $this->db->prepare('UPDATE users SET password = ? WHERE id = ?');
        return $stmt->execute([$passwordHash, $id]);
    }

    public function updateAvatar(int $id, string $path): bool
    {
        $stmt = $this->db->prepare('UPDATE users SET avatar = ? WHERE id = ?');
        return $stmt->execute([$path, $id]);
    }

    public function recordLogin(int $id): void
    {
        $stmt = $this->db->prepare('UPDATE users SET last_login_at = NOW() WHERE id = ?');
        $stmt->execute([$id]);
    }

    public function storageUsedBytes(int $userId): int
    {
        $stmt = $this->db->prepare(
            'SELECT COALESCE(SUM(size_bytes), 0) AS total FROM media WHERE user_id = ?'
        );
        $stmt->execute([$userId]);
        return (int) $stmt->fetchColumn();
    }

    public function storageLimitBytes(int $userId): int
    {
        $stmt = $this->db->prepare('SELECT storage_limit_bytes FROM users WHERE id = ?');
        $stmt->execute([$userId]);
        return (int) $stmt->fetchColumn();
    }

    /**
     * @return array{data: array, total: int, per_page: int}
     */
    public function paginateAdmin(string $search = '', int $page = 1, int $perPage = 15): array
    {
        $where = '';
        $params = [];
        if ($search !== '') {
            // Single placeholder reference (native PDO prepares reject repeats).
            $where = "WHERE CONCAT_WS(' ', name, email) LIKE :search";
            $params[':search'] = '%' . $search . '%';
        }

        $offset = max(0, ($page - 1) * $perPage);

        $countStmt = $this->db->prepare('SELECT COUNT(*) FROM users ' . $where);
        $countStmt->execute($params);
        $total = (int) $countStmt->fetchColumn();

        $stmt = $this->db->prepare(
            'SELECT u.*,
                    (SELECT COUNT(*) FROM notes n WHERE n.user_id = u.id) AS notes_count,
                    (SELECT COALESCE(SUM(m.size_bytes), 0) FROM media m WHERE m.user_id = u.id) AS storage_bytes
             FROM users u ' . $where . '
             ORDER BY u.created_at DESC
             LIMIT :limit OFFSET :offset'
        );
        foreach ($params as $key => $value) {
            $stmt->bindValue($key, $value, PDO::PARAM_STR);
        }
        $stmt->bindValue(':limit', $perPage, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();

        return [
            'data'     => $stmt->fetchAll(),
            'total'    => $total,
            'per_page' => $perPage,
        ];
    }

    public function updateAdminStatus(int $id, bool $active): bool
    {
        $stmt = $this->db->prepare('UPDATE users SET is_active = ? WHERE id = ?');
        return $stmt->execute([$active ? 1 : 0, $id]);
    }

    public function updateAdminRole(int $id, string $role): bool
    {
        $stmt = $this->db->prepare('UPDATE users SET role = ? WHERE id = ?');
        return $stmt->execute([$role, $id]);
    }

    public function delete(int $id): bool
    {
        $stmt = $this->db->prepare('DELETE FROM users WHERE id = ?');
        return $stmt->execute([$id]);
    }

    public function countAll(): int
    {
        return (int) $this->db->query('SELECT COUNT(*) FROM users')->fetchColumn();
    }

    public function countByRole(string $role): int
    {
        $stmt = $this->db->prepare('SELECT COUNT(*) FROM users WHERE role = ?');
        $stmt->execute([$role]);
        return (int) $stmt->fetchColumn();
    }

    public function countNewSince(string $since): int
    {
        $stmt = $this->db->prepare('SELECT COUNT(*) FROM users WHERE created_at >= ?');
        $stmt->execute([$since]);
        return (int) $stmt->fetchColumn();
    }

    public function countActive(): int
    {
        return (int) $this->db->query('SELECT COUNT(*) FROM users WHERE is_active = 1')->fetchColumn();
    }

    public function storageStats(): array
    {
        return $this->db->query(
            'SELECT COALESCE(SUM(size_bytes), 0) AS total_bytes, COUNT(*) AS files
             FROM media'
        )->fetch();
    }
}
