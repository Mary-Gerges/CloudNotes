<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\ActivityLogRepository;
use App\Repositories\FolderRepository;
use App\Repositories\MediaRepository;
use App\Repositories\NoteRepository;
use App\Repositories\ShareRepository;
use App\Repositories\TagRepository;
use App\Repositories\UserRepository;

final class DashboardService
{
    private const STORAGE_LABELS = [
        'image'    => 'Images',
        'document' => 'Documents',
        'pdf'      => 'PDFs',
        'video'    => 'Videos',
        'audio'    => 'Voice & audio',
        'other'    => 'Other',
    ];

    public function __construct(
        private readonly NoteRepository $notes,
        private readonly FolderRepository $folders,
        private readonly ShareRepository $shares,
        private readonly UserRepository $users,
        private readonly ActivityLogRepository $activity,
        private readonly MediaRepository $media,
        private readonly TagRepository $tags
    ) {
    }

    public function stats(int $userId): array
    {
        $storageUsed  = $this->users->storageUsedBytes($userId);
        $storageLimit = $this->users->storageLimitBytes($userId);

        return [
            'total_notes'    => $this->notes->countTotal($userId),
            'archived_notes' => $this->notes->countArchived($userId),
            'favorite_notes' => $this->notes->countFavorite($userId),
            'pinned_notes'   => $this->notes->countPinned($userId),
            'trash_notes'    => $this->notes->countInTrash($userId),
            'folders'        => $this->folders->countForUser($userId),
            'shared_with_me' => $this->shares->countSharedWithUser($userId),
            'shared_by_me'   => $this->shares->countSharedByUser($userId),
            'tags'           => $this->tags->countForUser($userId),
            'storage'        => [
                'used_bytes'  => $storageUsed,
                'limit_bytes' => $storageLimit,
                'percent'     => $storageLimit > 0 ? min(100, round(($storageUsed / $storageLimit) * 100, 1)) : 0,
            ],
        ];
    }

    public function charts(int $userId): array
    {
        return [
            'by_priority' => $this->notes->countByPriority($userId),
            'by_folder'   => $this->notes->countByFolder($userId),
            'weekly'      => $this->weeklyActivity($userId),
        ];
    }

    public function weeklyActivity(int $userId): array
    {
        return $this->notes->weeklyActivity($userId);
    }

    /**
     * Activity series for the dashboard analytics widget.
     */
    public function analytics(int $userId): array
    {
        return [
            'weekly'  => $this->series($userId, 'weekly'),
            'monthly' => $this->series($userId, 'monthly'),
            'yearly'  => $this->series($userId, 'yearly'),
        ];
    }

    /**
     * Storage usage broken down by content type.
     */
    public function storageByType(int $userId): array
    {
        $buckets = ['image' => 0, 'document' => 0, 'pdf' => 0, 'video' => 0, 'audio' => 0, 'other' => 0];
        $counts  = $buckets;

        foreach ($this->media->usageByType($userId) as $row) {
            $type = $this->classifyMime($row['mime_type']);
            $buckets[$type] += $row['bytes'];
            $counts[$type]  += $row['count'];
        }

        $totalBytes = array_sum($buckets);
        $totalCount = array_sum($counts);

        $types = [];
        foreach ($buckets as $type => $bytes) {
            if ($bytes <= 0 && $counts[$type] <= 0) {
                continue;
            }
            $types[] = [
                'type'    => $type,
                'label'   => self::STORAGE_LABELS[$type],
                'bytes'   => $bytes,
                'count'   => $counts[$type],
                'percent' => $totalBytes > 0 ? round(($bytes / $totalBytes) * 100, 1) : 0,
            ];
        }
        usort($types, static fn (array $a, array $b): int => $b['bytes'] <=> $a['bytes']);

        return [
            'types'       => $types,
            'total_bytes' => $totalBytes,
            'total_count' => $totalCount,
        ];
    }

    /**
     * Personal writing / usage statistics for the dashboard.
     */
    public function personal(int $userId): array
    {
        $totals = $this->notes->lifetimeTextTotals($userId);
        $words  = $totals['words'];

        $dates  = $this->activity->activityDates($userId);
        $streak = $this->computeStreak($dates);

        $monthly  = $this->notes->monthlyProgress($userId);
        $topTags  = $this->tags->list($userId);
        usort($topTags, static fn (array $a, array $b): int => $b['notes_count'] <=> $a['notes_count']);

        return [
            'words_total'      => $words,
            'characters_total' => $totals['characters'],
            'reading_minutes'  => (int) round($words / 200),
            'streak_days'      => $streak,
            'days_active'      => count($dates),
            'most_active_day'  => $this->activity->mostActiveWeekday($userId),
            'monthly_notes'    => $monthly['current'],
            'monthly_prev'     => $monthly['previous'],
            'top_tags'         => array_slice(array_map(
                static fn (array $t): array => [
                    'id'    => (int) $t['id'],
                    'name'  => $t['name'],
                    'color' => $t['color'],
                    'count' => (int) $t['notes_count'],
                ],
                $topTags
            ), 0, 5),
        ];
    }

    public function recentActivity(int $userId, int $limit = 10): array
    {
        return $this->activity->recent($userId, $limit);
    }

    public function recentNotes(int $userId, int $limit = 8): array
    {
        return $this->notes->recent($userId, $limit);
    }

    /**
     * @return array<int, array{key: string, label: string, notes: int, words: int, attachments: int}>
     */
    private function series(int $userId, string $period): array
    {
        $now = new \DateTimeImmutable('today');

        switch ($period) {
            case 'yearly':
                $buckets = [];
                for ($i = 11; $i >= 0; $i--) {
                    $date = $now->modify("-{$i} months");
                    $key  = $date->format('Y-m');
                    $buckets[$key] = ['key' => $key, 'label' => $date->format('M y'), 'notes' => 0, 'words' => 0, 'attachments' => 0];
                }
                $start   = $now->modify('-11 months')->format('Y-m-01');
                $dateKey = static fn (string $ts): string => substr($ts, 0, 7);
                break;
            case 'monthly':
                $buckets = [];
                for ($i = 29; $i >= 0; $i--) {
                    $date = $now->modify("-{$i} days");
                    $key  = $date->format('Y-m-d');
                    $buckets[$key] = ['key' => $key, 'label' => $date->format('d M'), 'notes' => 0, 'words' => 0, 'attachments' => 0];
                }
                $start   = $now->modify('-29 days')->format('Y-m-d');
                $dateKey = static fn (string $ts): string => substr($ts, 0, 10);
                break;
            default: // weekly
                $buckets = [];
                for ($i = 6; $i >= 0; $i--) {
                    $date = $now->modify("-{$i} days");
                    $key  = $date->format('Y-m-d');
                    $buckets[$key] = ['key' => $key, 'label' => $date->format('D'), 'notes' => 0, 'words' => 0, 'attachments' => 0];
                }
                $start   = $now->modify('-6 days')->format('Y-m-d');
                $dateKey = static fn (string $ts): string => substr($ts, 0, 10);
                break;
        }

        foreach ($this->notes->createdBetween($userId, $start, $now->format('Y-m-d')) as $note) {
            $key = $dateKey($note['created_at']);
            if (!isset($buckets[$key])) {
                continue;
            }
            $buckets[$key]['notes']++;
            $buckets[$key]['words'] += $this->countWords($note['text']);
        }

        foreach ($this->media->createdBetween($userId, $start, $now->format('Y-m-d')) as $file) {
            $key = $dateKey($file['created_at']);
            if (isset($buckets[$key])) {
                $buckets[$key]['attachments']++;
            }
        }

        return array_values($buckets);
    }

    private function countWords(string $html): int
    {
        $plain = trim(preg_replace('/\s+/u', ' ', html_entity_decode(strip_tags($html), ENT_QUOTES | ENT_HTML5, 'UTF-8')) ?? '');
        if ($plain === '') {
            return 0;
        }
        return count(preg_split('/\s+/u', $plain, -1, PREG_SPLIT_NO_EMPTY) ?: []);
    }

    /**
     * @param string[] $dates Y-m-d strings, newest first
     */
    private function computeStreak(array $dates): int
    {
        if ($dates === []) {
            return 0;
        }

        $set   = array_flip($dates);
        $today = (new \DateTimeImmutable('today'))->format('Y-m-d');
        $cursor = new \DateTimeImmutable('today');

        // A streak counts even if the user did not write today yet.
        if (!isset($set[$today])) {
            $cursor = $cursor->modify('-1 day');
            if (!isset($set[$cursor->format('Y-m-d')])) {
                return 0;
            }
        }

        $streak = 0;
        while (isset($set[$cursor->format('Y-m-d')])) {
            $streak++;
            $cursor = $cursor->modify('-1 day');
        }
        return $streak;
    }

    private function classifyMime(string $mime): string
    {
        $mime = strtolower($mime);
        if (str_starts_with($mime, 'image/')) return 'image';
        if (str_starts_with($mime, 'video/')) return 'video';
        if (str_starts_with($mime, 'audio/')) return 'audio';
        if ($mime === 'application/pdf' || str_ends_with($mime, 'pdf')) return 'pdf';
        if (str_starts_with($mime, 'text/')) return 'document';
        if (str_contains($mime, 'spreadsheet') || str_contains($mime, 'officedocument') || str_contains($mime, 'word')) {
            return 'document';
        }
        return 'other';
    }
}
