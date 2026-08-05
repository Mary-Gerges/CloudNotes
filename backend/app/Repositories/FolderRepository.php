<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Core\Database;
use PDO;

final class FolderRepository
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::connection();
    }

    /**
     * Returns all folders for the user as a nested tree.
     */
    public function tree(int $userId): array
    {
        $stmt = $this->db->prepare(
            'SELECT f.*, COUNT(n.id) AS notes_count
             FROM folders f
             LEFT JOIN notes n ON n.folder_id = f.id AND n.deleted_at IS NULL
             WHERE f.user_id = ?
             GROUP BY f.id
             ORDER BY f.name ASC'
        );
        $stmt->execute([$userId]);
        $rows = $stmt->fetchAll();

        $byId = [];
        foreach ($rows as $row) {
            $row['children'] = [];
            $byId[(int) $row['id']] = $row;
        }

        $tree = [];
        foreach ($byId as $id => $row) {
            if ($row['parent_id'] !== null && isset($byId[(int) $row['parent_id']])) {
                $byId[(int) $row['parent_id']]['children'][] = &$byId[$id];
            } else {
                $tree[] = &$byId[$id];
            }
        }
        unset($byId, $row);

        return $tree;
    }

    /**
     * Flat list with all fields — used for move/select dropdowns.
     */
    public function flat(int $userId): array
    {
        $stmt = $this->db->prepare(
            'SELECT * FROM folders WHERE user_id = ? ORDER BY name ASC'
        );
        $stmt->execute([$userId]);
        return $stmt->fetchAll();
    }

    public function findOwned(int $id, int $userId): ?array
    {
        $stmt = $this->db->prepare('SELECT * FROM folders WHERE id = ? AND user_id = ? LIMIT 1');
        $stmt->execute([$id, $userId]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public function create(int $userId, string $name, ?int $parentId, string $color): int
    {
        $stmt = $this->db->prepare(
            'INSERT INTO folders (user_id, parent_id, name, color) VALUES (?, ?, ?, ?)'
        );
        $stmt->execute([$userId, $parentId, $name, $color]);
        return (int) $this->db->lastInsertId();
    }

    public function update(int $id, string $name, ?int $parentId, string $color): bool
    {
        $stmt = $this->db->prepare(
            'UPDATE folders SET name = ?, parent_id = ?, color = ? WHERE id = ?'
        );
        return $stmt->execute([$name, $parentId, $color, $id]);
    }

    public function delete(int $id): bool
    {
        $stmt = $this->db->prepare('DELETE FROM folders WHERE id = ?');
        return $stmt->execute([$id]);
    }

    /**
     * Validates a folder is not the descendant of the target parent
     * (prevents cycles when moving folders).
     */
    public function isDescendantOf(int $candidateId, int $targetParentId): bool
    {
        $current = $targetParentId;
        $seen = [];
        while ($current !== null) {
            if ($current === $candidateId) {
                return true;
            }
            if (isset($seen[$current])) {
                break;
            }
            $seen[$current] = true;
            $stmt = $this->db->prepare('SELECT parent_id FROM folders WHERE id = ?');
            $stmt->execute([$current]);
            $current = $stmt->fetchColumn() ?: null;
        }
        return false;
    }

    public function countForUser(int $userId): int
    {
        $stmt = $this->db->prepare('SELECT COUNT(*) FROM folders WHERE user_id = ?');
        $stmt->execute([$userId]);
        return (int) $stmt->fetchColumn();
    }

    public function countAllPlatform(): int
    {
        return (int) $this->db->query('SELECT COUNT(*) FROM folders')->fetchColumn();
    }
}
