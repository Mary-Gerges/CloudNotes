<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Core\Database;
use PDO;

final class MediaRepository
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::connection();
    }

    public function create(int $userId, ?int $noteId, string $filename, string $path, string $mime, int $sizeBytes): int
    {
        $stmt = $this->db->prepare(
            'INSERT INTO media (user_id, note_id, filename, path, mime_type, size_bytes)
             VALUES (?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([$userId, $noteId, $filename, $path, $mime, $sizeBytes]);
        return (int) $this->db->lastInsertId();
    }

    public function deleteById(int $id): bool
    {
        $stmt = $this->db->prepare('DELETE FROM media WHERE id = ?');
        return $stmt->execute([$id]);
    }

    public function deleteByPath(string $path): bool
    {
        $stmt = $this->db->prepare('DELETE FROM media WHERE path = ?');
        return $stmt->execute([$path]);
    }

    public function listForNote(int $noteId): array
    {
        $stmt = $this->db->prepare('SELECT * FROM media WHERE note_id = ? ORDER BY created_at DESC');
        $stmt->execute([$noteId]);
        return $stmt->fetchAll();
    }

    public function listForUser(int $userId): array
    {
        $stmt = $this->db->prepare(
            "SELECT id, path FROM media
             WHERE user_id = ? AND path LIKE 'storage/uploads/%'
               AND created_at < DATE_SUB(NOW(), INTERVAL 60 SECOND)"
        );
        $stmt->execute([$userId]);
        return $stmt->fetchAll();
    }

    /**
     * Attachments uploaded between two dates (inclusive), used for the
     * dashboard activity series.
     *
     * @return array<int, array{created_at: string}>
     */
    public function createdBetween(int $userId, string $start, string $end): array
    {
        $stmt = $this->db->prepare(
            'SELECT created_at FROM media
             WHERE user_id = ? AND DATE(created_at) BETWEEN ? AND ?'
        );
        $stmt->execute([$userId, $start, $end]);
        return $stmt->fetchAll();
    }

    /**
     * Storage usage grouped by MIME type for a user.
     *
     * @return array<int, array{mime_type: string, bytes: int, count: int}>
     */
    public function usageByType(int $userId): array
    {
        $stmt = $this->db->prepare(
            'SELECT mime_type, SUM(size_bytes) AS bytes, COUNT(*) AS count
             FROM media
             WHERE user_id = ?
             GROUP BY mime_type
             ORDER BY bytes DESC'
        );
        $stmt->execute([$userId]);
        return array_map(
            static fn (array $row): array => [
                'mime_type' => (string) $row['mime_type'],
                'bytes'     => (int) $row['bytes'],
                'count'     => (int) $row['count'],
            ],
            $stmt->fetchAll()
        );
    }
}
