<?php

declare(strict_types=1);

namespace App\Models;

final class Folder extends Model
{
    public function toArray(): array
    {
        return [
            'id'         => (int) $this->get('id'),
            'user_id'    => (int) $this->get('user_id'),
            'parent_id'  => $this->get('parent_id') !== null ? (int) $this->get('parent_id') : null,
            'name'       => $this->get('name'),
            'color'      => $this->get('color', '#6366f1'),
            'children'   => $this->get('children', []),
            'notes_count' => (int) $this->get('notes_count', 0),
            'created_at' => $this->get('created_at'),
        ];
    }
}
