<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Core\Database;
use PDO;

final class ActivityLogRepository
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::connection();
    }

    public function log(
        int $userId,
        string $action,
        string $entityType,
        ?int $entityId,
        array $details = [],
        ?string $ip = null
    ): void {
        $stmt = $this->db->prepare(
            'INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details, ip_address)
             VALUES (?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $userId,
            $action,
            $entityType,
            $entityId,
            json_encode($details, JSON_UNESCAPED_UNICODE),
            $ip,
        ]);
    }

    public function recent(int $userId, int $limit = 10): array
    {
        $stmt = $this->db->prepare(
            'SELECT * FROM activity_logs WHERE user_id = :user_id ORDER BY created_at DESC LIMIT :limit'
        );
        $stmt->bindValue(':user_id', $userId, PDO::PARAM_INT);
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    /**
     * Distinct calendar days (Y-m-d) on which the user had activity.
     *
     * @return string[]
     */
    public function activityDates(int $userId): array
    {
        $stmt = $this->db->prepare(
            'SELECT DISTINCT DATE(created_at) AS day FROM activity_logs
             WHERE user_id = ? AND created_at >= DATE_SUB(CURDATE(), INTERVAL 90 DAY)
             ORDER BY day DESC'
        );
        $stmt->execute([$userId]);
        return array_column($stmt->fetchAll(), 'day');
    }

    /**
     * Weekday name with the most activity for the user, or null.
     */
    public function mostActiveWeekday(int $userId): ?string
    {
        $stmt = $this->db->prepare(
            "SELECT DAYNAME(created_at) AS day, COUNT(*) AS total
             FROM activity_logs
             WHERE user_id = ? AND created_at >= DATE_SUB(CURDATE(), INTERVAL 365 DAY)
             GROUP BY DAYNAME(created_at)
             ORDER BY total DESC
             LIMIT 1"
        );
        $stmt->execute([$userId]);
        $row = $stmt->fetch();
        return $row ? $row['day'] : null;
    }

    /**
     * @return array{data: array, total: int, per_page: int}
     */
    public function paginateAdmin(string $action = '', int $page = 1, int $perPage = 20): array
    {
        $where = '';
        $params = [];
        if ($action !== '') {
            $where = 'WHERE action LIKE :action';
            $params[':action'] = '%' . $action . '%';
        }

        $offset = max(0, ($page - 1) * $perPage);

        $countStmt = $this->db->prepare('SELECT COUNT(*) FROM activity_logs ' . $where);
        $countStmt->execute($params);
        $total = (int) $countStmt->fetchColumn();

        $stmt = $this->db->prepare(
            'SELECT l.*, u.name AS user_name, u.email AS user_email
             FROM activity_logs l
             LEFT JOIN users u ON u.id = l.user_id
             ' . $where . '
             ORDER BY l.created_at DESC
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

    public function countAllPlatform(): int
    {
        return (int) $this->db->query('SELECT COUNT(*) FROM activity_logs')->fetchColumn();
    }

    public function countSince(string $since): int
    {
        $stmt = $this->db->prepare('SELECT COUNT(*) FROM activity_logs WHERE created_at >= ?');
        $stmt->execute([$since]);
        return (int) $stmt->fetchColumn();
    }
}
