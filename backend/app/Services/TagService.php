<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\ActivityLogRepository;
use App\Repositories\TagRepository;
use App\Helpers\Sanitizer;
use InvalidArgumentException;

final class TagService
{
    public function __construct(
        private readonly TagRepository $tags,
        private readonly ActivityLogRepository $activity
    ) {
    }

    public function list(int $userId): array
    {
        return $this->tags->list($userId);
    }

    public function create(int $userId, string $name, string $color): array
    {
        $name = mb_substr(Sanitizer::text($name), 0, 60);

        $existing = array_column($this->tags->list($userId), 'name');
        if (in_array(mb_strtolower($name), array_map('mb_strtolower', $existing), true)) {
            throw new InvalidArgumentException('A tag with this name already exists.');
        }

        $id = $this->tags->create($userId, $name, $this->sanitizeColor($color));
        $this->activity->log($userId, 'tag.created', 'tag', $id, ['name' => $name]);

        return $this->tags->findOwned($id, $userId) ?? [];
    }

    public function update(int $userId, int $tagId, string $name, string $color): array
    {
        $tag = $this->tags->findOwned($tagId, $userId);
        if ($tag === null) {
            throw new InvalidArgumentException('Tag not found.', 404);
        }

        $this->tags->update($tagId, mb_substr(Sanitizer::text($name), 0, 60), $this->sanitizeColor($color));
        $this->activity->log($userId, 'tag.updated', 'tag', $tagId, ['name' => $name]);

        return $this->tags->findOwned($tagId, $userId) ?? [];
    }

    public function delete(int $userId, int $tagId): void
    {
        $tag = $this->tags->findOwned($tagId, $userId);
        if ($tag === null) {
            throw new InvalidArgumentException('Tag not found.', 404);
        }

        $this->tags->delete($tagId);
        $this->activity->log($userId, 'tag.deleted', 'tag', $tagId, ['name' => $tag['name']]);
    }

    private function sanitizeColor(string $color): string
    {
        return preg_match('/^#[0-9a-fA-F]{6}$/', $color) ? strtolower($color) : '#10b981';
    }
}
