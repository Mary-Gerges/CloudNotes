<?php

declare(strict_types=1);

namespace App\Validators;

use App\Helpers\Sanitizer;
use App\Models\Note;

final class NoteValidator extends Validator
{
    public function validateCreate(array $data): array
    {
        $title = Sanitizer::text($data['title'] ?? '');
        $color = $data['color'] ?? '#ffffff';
        $priority = $data['priority'] ?? 'medium';

        if (mb_strlen($title) > 255) {
            $this->fail('title', 'Title cannot exceed 255 characters.');
        }
        if (!$this->hexColor($color)) {
            $this->fail('color', 'Invalid color value.');
        }
        if (!in_array($priority, Note::PRIORITIES, true)) {
            $this->fail('priority', 'Priority must be low, medium or high.');
        }

        $this->assertValid('Unable to create note.');

        return [
            'title'      => $title,
            'content'    => Sanitizer::text($data['content'] ?? ''),
            'rich_text'  => Sanitizer::text($data['rich_text'] ?? ''),
            'color'      => strtolower($color),
            'priority'   => $priority,
            'folder_id'  => isset($data['folder_id']) && $data['folder_id'] !== null ? (int) $data['folder_id'] : null,
            'tags'       => $data['tags'] ?? [],
        ];
    }

    public function validateUpdate(array $data): array
    {
        // Updates are partial — only validate fields that are present.
        if (array_key_exists('title', $data) && mb_strlen(Sanitizer::text($data['title'])) > 255) {
            $this->fail('title', 'Title cannot exceed 255 characters.');
        }
        if (array_key_exists('color', $data) && !$this->hexColor($data['color'])) {
            $this->fail('color', 'Invalid color value.');
        }
        if (array_key_exists('priority', $data) && !in_array($data['priority'], Note::PRIORITIES, true)) {
            $this->fail('priority', 'Priority must be low, medium or high.');
        }

        $this->assertValid('Unable to update note.');

        $out = $data;
        if (array_key_exists('title', $out)) {
            $out['title'] = Sanitizer::text($out['title']);
        }
        if (array_key_exists('content', $out)) {
            $out['content'] = Sanitizer::text($out['content']);
        }
        if (array_key_exists('rich_text', $out)) {
            $out['rich_text'] = Sanitizer::text($out['rich_text']);
        }
        return $out;
    }

    public function validateFilters(array $query): array
    {
        $allowed = ['status', 'q', 'folder_id', 'tag_id', 'priority', 'color', 'sort', 'favorite', 'pinned'];

        $filters = [];
        foreach ($allowed as $key) {
            if (array_key_exists($key, $query)) {
                $filters[$key] = $query[$key];
            }
        }
        return $filters;
    }
}
