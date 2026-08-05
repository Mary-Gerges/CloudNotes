<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\MediaRepository;
use App\Repositories\NoteRepository;

/**
 * Garbage collection for uploaded note images.
 *
 * A media row (and its file) is deleted once it is no longer referenced by any
 * of the user's notes. Trashed notes still count as references, so images never
 * disappear while a note can still be restored.
 */
final class MediaService
{
    private const PREFIX = 'storage/uploads/';

    private string $uploadDir;

    public function __construct(
        private readonly MediaRepository $media,
        private readonly NoteRepository $notes
    ) {
        $config = require __DIR__ . '/../../config/config.php';
        $this->uploadDir = $config['storage']['upload_dir'];
    }

    /**
     * @return int number of orphaned files removed
     */
    public function sweepOrphans(int $userId): int
    {
        $rows = $this->media->listForUser($userId);
        if ($rows === []) {
            return 0;
        }

        $referenced = $this->referencedPaths($userId);
        $removed = 0;

        foreach ($rows as $row) {
            $path = (string) ($row['path'] ?? '');

            // Skip anything not in the notes folder.
            if (!str_starts_with($path, self::PREFIX . 'notes/')) {
                continue;
            }

            if (isset($referenced[$path])) {
                continue;
            }

            $file = $this->uploadDir . '/' . substr($path, strlen(self::PREFIX));
            if (is_file($file)) {
                @unlink($file);
            }

            $this->media->deleteById((int) $row['id']);
            $removed++;
        }

        return $removed;
    }

    /**
     * @return array<string, true> relative paths currently referenced in HTML
     */
    private function referencedPaths(int $userId): array
    {
        $paths = [];

        foreach ($this->notes->allRichTextFor($userId) as $html) {
            if (preg_match_all(
                '#(?:https?://[^\s"\'<>]*?/)?(storage/uploads/notes/[A-Za-z0-9_.\-]+)#i',
                $html,
                $matches
            )) {
                foreach ($matches[1] as $path) {
                    $paths[$path] = true;
                }
            }
        }

        return $paths;
    }
}
