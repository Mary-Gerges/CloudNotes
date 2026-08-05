<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Core\Database;
use PDO;

final class TagRepository
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::connection();
    }

    public function list(int $userId): array
    {
        $stmt = $this->db->prepare(
            'SELECT t.*, COUNT(nt.note_id) AS notes_count
             FROM tags t
             LEFT JOIN note_tags nt ON nt.tag_id = t.id
             WHERE t.user_id = ?
             GROUP BY t.id
             ORDER BY t.name ASC'
        );
        $stmt->execute([$userId]);
        return $stmt->fetchAll();
    }

    public function findOwned(int $id, int $userId): ?array
    {
        $stmt = $this->db->prepare('SELECT * FROM tags WHERE id = ? AND user_id = ? LIMIT 1');
        $stmt->execute([$id, $userId]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public function create(int $userId, string $name, string $color): int
    {
        $stmt = $this->db->prepare('INSERT INTO tags (user_id, name, color) VALUES (?, ?, ?)');
        $stmt->execute([$userId, $name, $color]);
        return (int) $this->db->lastInsertId();
    }

    public function update(int $id, string $name, string $color): bool
    {
        $stmt = $this->db->prepare('UPDATE tags SET name = ?, color = ? WHERE id = ?');
        return $stmt->execute([$name, $color, $id]);
    }

    public function delete(int $id): bool
    {
        $stmt = $this->db->prepare('DELETE FROM tags WHERE id = ?');
        return $stmt->execute([$id]);
    }

    /**
     * Returns IDs of all tags owned by the user (used to validate input).
     */
    public function ownedIds(int $userId): array
    {
        $stmt = $this->db->prepare('SELECT id FROM tags WHERE user_id = ?');
        $stmt->execute([$userId]);
        return array_map('intval', $stmt->fetchAll(PDO::FETCH_COLUMN));
    }

    public function countForUser(int $userId): int
    {
        $stmt = $this->db->prepare('SELECT COUNT(*) FROM tags WHERE user_id = ?');
        $stmt->execute([$userId]);
        return (int) $stmt->fetchColumn();
    }

    public function countAllPlatform(): int
    {
        return (int) $this->db->query('SELECT COUNT(*) FROM tags')->fetchColumn();
    }
}
