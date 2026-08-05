<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Core\Database;
use PDO;

final class NoteRepository
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::connection();
    }

    public const SORTS = [
        'updated_desc'  => 'n.updated_at DESC',
        'created_desc'  => 'n.created_at DESC',
        'created_asc'   => 'n.created_at ASC',
        'title_asc'     => 'n.title ASC',
        'title_desc'    => 'n.title DESC',
        'priority_desc' => "FIELD(n.priority, 'high', 'medium', 'low') ASC",
    ];

    /**
     * @return array{data: array, total: int, per_page: int}
     */
    public function paginate(int $userId, array $filters = [], int $page = 1, int $perPage = 24): array
    {
        $where = ['n.user_id = :user_id'];
        $params = [':user_id' => $userId];

        $status = $filters['status'] ?? 'active';
        if ($status === 'trash') {
            $where[] = 'n.deleted_at IS NOT NULL';
        } else {
            $where[] = 'n.deleted_at IS NULL';
            if ($status === 'archived') {
                $where[] = 'n.is_archived = 1';
            } elseif ($status === 'active') {
                $where[] = 'n.is_archived = 0';
            }
        }

        if (!empty($filters['q'])) {
            // Single placeholder reference (native PDO prepares reject repeats).
            $where[] = "CONCAT_WS(' ', COALESCE(n.title, ''), COALESCE(n.content, ''), COALESCE(n.rich_text, '')) LIKE :q";
            $params[':q'] = '%' . $filters['q'] . '%';
        }

        if (!empty($filters['folder_id'])) {
            $where[] = 'n.folder_id = :folder_id';
            $params[':folder_id'] = (int) $filters['folder_id'];
        }

        if (isset($filters['favorite']) && (int) $filters['favorite'] === 1) {
            $where[] = 'n.is_favorite = 1';
        }

        if (isset($filters['pinned']) && (int) $filters['pinned'] === 1) {
            $where[] = 'n.is_pinned = 1';
        }

        if (!empty($filters['priority'])) {
            $where[] = 'n.priority = :priority';
            $params[':priority'] = $filters['priority'];
        }

        if (!empty($filters['color'])) {
            $where[] = 'n.color = :color';
            $params[':color'] = $filters['color'];
        }

        if (!empty($filters['tag_id'])) {
            $where[] = 'EXISTS (
                SELECT 1 FROM note_tags nt WHERE nt.note_id = n.id AND nt.tag_id = :tag_id
            )';
            $params[':tag_id'] = (int) $filters['tag_id'];
        }

        $whereSql = implode(' AND ', $where);
        $sort = self::SORTS[$filters['sort'] ?? 'updated_desc'] ?? self::SORTS['updated_desc'];

        $offset = max(0, ($page - 1) * $perPage);

        $countStmt = $this->db->prepare('SELECT COUNT(*) FROM notes n WHERE ' . $whereSql);
        $countStmt->execute($params);
        $total = (int) $countStmt->fetchColumn();

        $stmt = $this->db->prepare(
            "SELECT n.*,
                    f.name AS folder_name,
                    f.color AS folder_color,
                    COALESCE(GROUP_CONCAT(DISTINCT CONCAT(t.id, ':', t.name, ':', t.color) ORDER BY t.id SEPARATOR '|~|'), '') AS tags_csv
             FROM notes n
             LEFT JOIN folders f  ON f.id  = n.folder_id
             LEFT JOIN note_tags nt ON nt.note_id = n.id
             LEFT JOIN tags t      ON t.id       = nt.tag_id
             WHERE {$whereSql}
             GROUP BY n.id, f.name, f.color
             ORDER BY n.is_pinned DESC, {$sort}, n.id DESC
             LIMIT :limit OFFSET :offset"
        );
        foreach ($params as $key => $value) {
            $stmt->bindValue($key, $value, PDO::PARAM_STR);
        }
        $stmt->bindValue(':limit', $perPage, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();

        $rows = $stmt->fetchAll();

        return [
            'data'     => array_map(fn (array $row) => $this->hydrate($row), $rows),
            'total'    => $total,
            'per_page' => $perPage,
        ];
    }

    /**
     * Finds a note the user owns (not deleted).
     */
    public function findOwned(int $id, int $userId): ?array
    {
        $stmt = $this->db->prepare(
            'SELECT n.*, f.name AS folder_name, f.color AS folder_color
             FROM notes n
             LEFT JOIN folders f ON f.id = n.folder_id
             WHERE n.id = ? AND n.user_id = ? AND n.deleted_at IS NULL
             LIMIT 1'
        );
        $stmt->execute([$id, $userId]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    /**
     * Finds a note regardless of ownership (used by admin / shares).
     */
    public function findAny(int $id): ?array
    {
        $stmt = $this->db->prepare(
            'SELECT n.*, f.name AS folder_name, f.color AS folder_color
             FROM notes n
             LEFT JOIN folders f ON f.id = n.folder_id
             WHERE n.id = ? LIMIT 1'
        );
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public function create(int $userId, array $data): int
    {
        $stmt = $this->db->prepare(
            'INSERT INTO notes
                (user_id, folder_id, title, content, rich_text, color, priority)
             VALUES (?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $userId,
            $data['folder_id'] ?? null,
            $data['title'] ?? '',
            $data['content'] ?? '',
            $data['rich_text'] ?? '',
            $data['color'] ?? '#ffffff',
            $data['priority'] ?? 'medium',
        ]);
        return (int) $this->db->lastInsertId();
    }

    public function update(int $id, array $data): bool
    {
        $allowed = [
            'folder_id', 'title', 'content', 'rich_text',
            'color', 'priority', 'is_archived', 'is_pinned', 'is_favorite',
        ];
        $sets = [];
        $params = [];
        foreach ($data as $key => $value) {
            if (!in_array($key, $allowed, true)) {
                continue;
            }
            $sets[] = "{$key} = :{$key}";
            $params[":{$key}"] = $value;
        }
        if ($sets === []) {
            return false;
        }
        $params[':id'] = $id;
        $stmt = $this->db->prepare('UPDATE notes SET ' . implode(', ', $sets) . ' WHERE id = :id');
        return $stmt->execute($params);
    }

    public function softDelete(int $id): bool
    {
        $stmt = $this->db->prepare('UPDATE notes SET deleted_at = NOW() WHERE id = ?');
        return $stmt->execute([$id]);
    }

    public function restore(int $id): bool
    {
        $stmt = $this->db->prepare(
            "UPDATE notes SET deleted_at = NULL, is_archived = 0 WHERE id = ?"
        );
        return $stmt->execute([$id]);
    }

    public function forceDelete(int $id): bool
    {
        $stmt = $this->db->prepare('DELETE FROM notes WHERE id = ?');
        return $stmt->execute([$id]);
    }

    /**
     * All rich_text bodies for a user (including trashed notes, so that
     * restoring a note never loses its images).
     *
     * @return string[]
     */
    public function allRichTextFor(int $userId): array
    {
        $stmt = $this->db->prepare('SELECT rich_text FROM notes WHERE user_id = ?');
        $stmt->execute([$userId]);
        return array_column($stmt->fetchAll(), 'rich_text');
    }

    public function setArchived(int $id, bool $archived): bool
    {
        $stmt = $this->db->prepare('UPDATE notes SET is_archived = ? WHERE id = ?');
        return $stmt->execute([$archived ? 1 : 0, $id]);
    }

    public function togglePin(int $id): bool
    {
        return $this->toggleFlag($id, 'is_pinned');
    }

    public function toggleFavorite(int $id): bool
    {
        return $this->toggleFlag($id, 'is_favorite');
    }

    private function toggleFlag(int $id, string $column): bool
    {
        $stmt = $this->db->prepare("UPDATE notes SET {$column} = 1 - {$column} WHERE id = ?");
        return $stmt->execute([$id]);
    }

    public function duplicate(int $id, int $userId, string $title): int
    {
        $source = $this->findOwned($id, $userId);
        if (!$source) {
            return 0;
        }

        $stmt = $this->db->prepare(
            'INSERT INTO notes (user_id, folder_id, title, content, rich_text, color, priority, is_pinned, is_favorite)
             VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0)'
        );
        $stmt->execute([
            $userId,
            $source['folder_id'],
            $title,
            $source['content'],
            $source['rich_text'],
            $source['color'],
            $source['priority'],
        ]);
        return (int) $this->db->lastInsertId();
    }

    public function move(int $id, ?int $folderId): bool
    {
        $stmt = $this->db->prepare('UPDATE notes SET folder_id = ? WHERE id = ?');
        return $stmt->execute([$folderId, $id]);
    }

    /**
     * Finds a live (non-deleted) note by its public share token,
     * including the owner's public profile for the shared viewer.
     */
    public function findByShareToken(string $token): ?array
    {
        $stmt = $this->db->prepare(
            'SELECT n.*,
                    u.name AS owner_name, u.email AS owner_email, u.avatar AS owner_avatar
             FROM notes n
             INNER JOIN users u ON u.id = n.user_id
             WHERE n.share_token = ? AND n.deleted_at IS NULL
             LIMIT 1'
        );
        $stmt->execute([$token]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public function setShareToken(int $id, ?string $token): bool
    {
        $stmt = $this->db->prepare('UPDATE notes SET share_token = ? WHERE id = ?');
        return $stmt->execute([$token, $id]);
    }

    public function attachTags(int $noteId, array $tagIds): void
    {
        $this->db->prepare('DELETE FROM note_tags WHERE note_id = ?')->execute([$noteId]);
        $stmt = $this->db->prepare('INSERT IGNORE INTO note_tags (note_id, tag_id) VALUES (?, ?)');
        foreach (array_unique(array_map('intval', $tagIds)) as $tagId) {
            if ($tagId > 0) {
                $stmt->execute([$noteId, $tagId]);
            }
        }
    }

    public function tagsForNote(int $noteId): array
    {
        $stmt = $this->db->prepare(
            'SELECT t.id, t.name, t.color
             FROM tags t
             INNER JOIN note_tags nt ON nt.tag_id = t.id
             WHERE nt.note_id = ? ORDER BY t.name'
        );
        $stmt->execute([$noteId]);
        return $stmt->fetchAll();
    }

    // ------------------------------------------------------------------
    // Dashboard / admin statistics
    // ------------------------------------------------------------------

    public function countTotal(int $userId): int
    {
        return $this->scalarForUser('COUNT(*)', $userId, 'deleted_at IS NULL');
    }

    public function countArchived(int $userId): int
    {
        return $this->scalarForUser('COUNT(*)', $userId, 'deleted_at IS NULL AND is_archived = 1');
    }

    public function countFavorite(int $userId): int
    {
        return $this->scalarForUser('COUNT(*)', $userId, 'deleted_at IS NULL AND is_favorite = 1');
    }

    public function countPinned(int $userId): int
    {
        return $this->scalarForUser('COUNT(*)', $userId, 'deleted_at IS NULL AND is_pinned = 1');
    }

    public function countInTrash(int $userId): int
    {
        return $this->scalarForUser('COUNT(*)', $userId, 'deleted_at IS NOT NULL');
    }

    public function countByPriority(int $userId): array
    {
        $stmt = $this->db->prepare(
            'SELECT priority, COUNT(*) AS total FROM notes
             WHERE user_id = ? AND deleted_at IS NULL AND is_archived = 0
             GROUP BY priority'
        );
        $stmt->execute([$userId]);
        return $stmt->fetchAll();
    }

    public function countByFolder(int $userId): array
    {
        $stmt = $this->db->prepare(
            'SELECT COALESCE(f.name, "Uncategorized") AS name, COUNT(n.id) AS total
             FROM notes n
             LEFT JOIN folders f ON f.id = n.folder_id
             WHERE n.user_id = ? AND n.deleted_at IS NULL AND n.is_archived = 0
             GROUP BY f.id, f.name
             ORDER BY total DESC'
        );
        $stmt->execute([$userId]);
        return $stmt->fetchAll();
    }

    /**
     * Notes created per day over the last 7 days.
     *
     * @return array<string, int> keyed by Y-m-d
     */
    public function weeklyActivity(int $userId): array
    {
        $stmt = $this->db->prepare(
            "SELECT DATE(created_at) AS day, COUNT(*) AS total
             FROM notes
             WHERE user_id = ? AND created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
             GROUP BY DATE(created_at)"
        );
        $stmt->execute([$userId]);
        $rows = $stmt->fetchAll();

        $map = [];
        foreach ($rows as $row) {
            $map[$row['day']] = (int) $row['total'];
        }

        // Fill missing days with 0
        $result = [];
        for ($i = 6; $i >= 0; $i--) {
            $day = date('Y-m-d', strtotime("-{$i} day"));
            $result[$day] = $map[$day] ?? 0;
        }
        return $result;
    }

    public function recent(int $userId, int $limit = 8): array
    {
        $stmt = $this->db->prepare(
            "SELECT n.*, COALESCE(GROUP_CONCAT(DISTINCT CONCAT(t.id, ':', t.name, ':', t.color) ORDER BY t.id SEPARATOR '|~|'), '') AS tags_csv
             FROM notes n
             LEFT JOIN note_tags nt ON nt.note_id = n.id
             LEFT JOIN tags t ON t.id = nt.tag_id
             WHERE n.user_id = :user_id AND n.deleted_at IS NULL
             GROUP BY n.id
             ORDER BY n.updated_at DESC
             LIMIT :limit"
        );
        $stmt->bindValue(':user_id', $userId, PDO::PARAM_INT);
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->execute();
        return array_map(fn (array $row) => $this->hydrate($row), $stmt->fetchAll());
    }

    /**
     * Notes created between two dates (inclusive), with plain-text bodies,
     * used to build the dashboard activity series.
     *
     * @return array<int, array{created_at: string, text: string}>
     */
    public function createdBetween(int $userId, string $start, string $end): array
    {
        $stmt = $this->db->prepare(
            'SELECT created_at, content, rich_text FROM notes
             WHERE user_id = ? AND deleted_at IS NULL
               AND DATE(created_at) BETWEEN ? AND ?'
        );
        $stmt->execute([$userId, $start, $end]);
        return array_map(function (array $row): array {
            return [
                'created_at' => (string) $row['created_at'],
                'text'       => $row['rich_text'] !== null && $row['rich_text'] !== ''
                    ? $row['rich_text']
                    : (string) ($row['content'] ?? ''),
            ];
        }, $stmt->fetchAll());
    }

    /**
     * Lifetime word / character totals for a user (non-deleted notes).
     *
     * @return array{words: int, characters: int}
     */
    public function lifetimeTextTotals(int $userId): array
    {
        $stmt = $this->db->prepare(
            'SELECT content, rich_text FROM notes
             WHERE user_id = ? AND deleted_at IS NULL'
        );
        $stmt->execute([$userId]);

        $words = 0;
        $characters = 0;
        foreach ($stmt->fetchAll() as $row) {
            $text = $row['rich_text'] !== null && $row['rich_text'] !== ''
                ? $row['rich_text']
                : (string) ($row['content'] ?? '');
            $plain = $this->toPlainText($text);
            if ($plain === '') {
                continue;
            }
            $tokens = preg_split('/\s+/u', $plain, -1, PREG_SPLIT_NO_EMPTY) ?: [];
            $words += count($tokens);
            $characters += mb_strlen($plain);
        }

        return ['words' => $words, 'characters' => $characters];
    }

    /**
     * Notes created in the current and previous calendar month.
     *
     * @return array{current: int, previous: int}
     */
    public function monthlyProgress(int $userId): array
    {
        $stmt = $this->db->prepare(
            'SELECT YEAR(created_at) AS y, MONTH(created_at) AS m, COUNT(*) AS total
             FROM notes
             WHERE user_id = ? AND deleted_at IS NULL
               AND created_at >= DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH), "%Y-%m-01")
             GROUP BY YEAR(created_at), MONTH(created_at)'
        );
        $stmt->execute([$userId]);

        $currentMonth = date('n');
        $currentYear = date('Y');
        $current = 0;
        $previous = 0;
        foreach ($stmt->fetchAll() as $row) {
            if ((int) $row['y'] === (int) $currentYear && (int) $row['m'] === (int) $currentMonth) {
                $current = (int) $row['total'];
            } else {
                $previous = (int) $row['total'];
            }
        }
        return ['current' => $current, 'previous' => $previous];
    }

    private function toPlainText(string $html): string
    {
        $text = html_entity_decode(strip_tags($html), ENT_QUOTES | ENT_HTML5, 'UTF-8');
        return trim(preg_replace('/\s+/u', ' ', $text) ?? '');
    }

    public function countAllPlatform(): int
    {
        return (int) $this->db->query('SELECT COUNT(*) FROM notes')->fetchColumn();
    }

    public function countNewPlatformSince(string $since): int
    {
        $stmt = $this->db->prepare('SELECT COUNT(*) FROM notes WHERE created_at >= ?');
        $stmt->execute([$since]);
        return (int) $stmt->fetchColumn();
    }

    private function scalarForUser(string $expr, int $userId, string $condition): int
    {
        $stmt = $this->db->prepare("SELECT {$expr} FROM notes WHERE user_id = ? AND {$condition}");
        $stmt->execute([$userId]);
        return (int) $stmt->fetchColumn();
    }

    private function hydrate(array $row): array
    {
        $tags = [];
        if (!empty($row['tags_csv'])) {
            foreach (explode('|~|', $row['tags_csv']) as $part) {
                $seg = explode(':', $part, 3);
                if (count($seg) === 3) {
                    $tags[] = ['id' => (int) $seg[0], 'name' => $seg[1], 'color' => $seg[2]];
                }
            }
        }
        unset($row['tags_csv']);

        $row['tags'] = $tags;
        $row['folder'] = $row['folder_id'] !== null
            ? ['id' => (int) $row['folder_id'], 'name' => $row['folder_name'] ?? '', 'color' => $row['folder_color'] ?? '#6366f1']
            : null;

        unset($row['folder_name'], $row['folder_color']);

        return $row;
    }
}
