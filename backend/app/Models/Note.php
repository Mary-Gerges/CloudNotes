<?php

declare(strict_types=1);

namespace App\Models;

final class Note extends Model
{
    public const PRIORITIES = ['low', 'medium', 'high'];

    public function toArray(): array
    {
        return [
            'id'          => (int) $this->get('id'),
            'user_id'     => (int) $this->get('user_id'),
            'folder_id'   => $this->get('folder_id') !== null ? (int) $this->get('folder_id') : null,
            'title'       => $this->get('title', ''),
            'content'     => $this->get('content', ''),
            'rich_text'   => $this->get('rich_text', ''),
            'color'       => $this->get('color', '#ffffff'),
            'priority'    => $this->get('priority', 'medium'),
            'is_archived' => (int) $this->get('is_archived', 0),
            'is_pinned'   => (int) $this->get('is_pinned', 0),
            'is_favorite' => (int) $this->get('is_favorite', 0),
            'folder'      => $this->get('folder'),
            'tags'        => $this->get('tags', []),
            'shared_by'   => $this->get('shared_by'),
            'permission'  => $this->get('permission'),
            'is_deleted'  => $this->get('deleted_at') !== null,
            'created_at'  => $this->get('created_at'),
            'updated_at'  => $this->get('updated_at'),
        ];
    }
}
