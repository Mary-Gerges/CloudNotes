<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Core\Database;
use PDO;

final class ShareRepository
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::connection();
    }

    /**
     * Notes shared WITH the user.
     */
    public function listSharedToMe(int $userId): array
    {
        $stmt = $this->db->prepare(
            'SELECT s.id, s.note_id, s.permission, s.status, s.created_at,
                    n.title, n.color, n.priority, n.updated_at AS note_updated_at,
                    u.name AS owner_name, u.email AS owner_email, u.avatar AS owner_avatar
             FROM shared_notes s
             INNER JOIN notes n ON n.id = s.note_id
             INNER JOIN users u ON u.id = s.owner_id
             WHERE s.user_id = ? AND n.deleted_at IS NULL
             ORDER BY s.updated_at DESC'
        );
        $stmt->execute([$userId]);
        return $stmt->fetchAll();
    }

    /**
     * Notes the user shared WITH others.
     */
    public function listSharedByMe(int $ownerId): array
    {
        $stmt = $this->db->prepare(
            'SELECT s.id, s.note_id, s.permission, s.status, s.created_at,
                    n.title, n.color,
                    u.name AS recipient_name, u.email AS recipient_email, u.avatar AS recipient_avatar
             FROM shared_notes s
             INNER JOIN notes n ON n.id = s.note_id
             INNER JOIN users u ON u.id = s.user_id
             WHERE s.owner_id = ?
             ORDER BY s.updated_at DESC'
        );
        $stmt->execute([$ownerId]);
        return $stmt->fetchAll();
    }

    public function findByNoteAndUser(int $noteId, int $userId): ?array
    {
        $stmt = $this->db->prepare(
            'SELECT * FROM shared_notes WHERE note_id = ? AND user_id = ? LIMIT 1'
        );
        $stmt->execute([$noteId, $userId]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare('SELECT * FROM shared_notes WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public function create(int $noteId, int $ownerId, int $userId, string $permission): int
    {
        $stmt = $this->db->prepare(
            'INSERT INTO shared_notes (note_id, owner_id, user_id, permission) VALUES (?, ?, ?, ?)'
        );
        $stmt->execute([$noteId, $ownerId, $userId, $permission]);
        return (int) $this->db->lastInsertId();
    }

    public function updatePermission(int $id, string $permission): bool
    {
        $stmt = $this->db->prepare('UPDATE shared_notes SET permission = ? WHERE id = ?');
        return $stmt->execute([$permission, $id]);
    }

    public function delete(int $id): bool
    {
        $stmt = $this->db->prepare('DELETE FROM shared_notes WHERE id = ?');
        return $stmt->execute([$id]);
    }

    /**
     * Best permission the user holds on a note (edit > view > null).
     */
    public function permissionFor(int $noteId, int $userId): ?string
    {
        $stmt = $this->db->prepare(
            'SELECT permission FROM shared_notes
             WHERE note_id = ? AND user_id = ?
             ORDER BY FIELD(permission, "edit", "view") ASC LIMIT 1'
        );
        $stmt->execute([$noteId, $userId]);
        $permission = $stmt->fetchColumn();
        return $permission !== false ? (string) $permission : null;
    }

    /**
     * Recipient IDs for a note (for "note updated" notifications).
     */
    public function recipientIds(int $noteId): array
    {
        $stmt = $this->db->prepare('SELECT user_id FROM shared_notes WHERE note_id = ?');
        $stmt->execute([$noteId]);
        return array_map('intval', $stmt->fetchAll(PDO::FETCH_COLUMN));
    }

    public function countSharedWithUser(int $userId): int
    {
        $stmt = $this->db->prepare(
            'SELECT COUNT(*) FROM shared_notes s
             INNER JOIN notes n ON n.id = s.note_id
             WHERE s.user_id = ? AND n.deleted_at IS NULL'
        );
        $stmt->execute([$userId]);
        return (int) $stmt->fetchColumn();
    }

    public function countSharedByUser(int $userId): int
    {
        $stmt = $this->db->prepare('SELECT COUNT(*) FROM shared_notes WHERE owner_id = ?');
        $stmt->execute([$userId]);
        return (int) $stmt->fetchColumn();
    }

    public function countAllPlatform(): int
    {
        return (int) $this->db->query('SELECT COUNT(*) FROM shared_notes')->fetchColumn();
    }
}
