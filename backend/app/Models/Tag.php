<?php

declare(strict_types=1);

namespace App\Models;

final class Tag extends Model
{
    public function toArray(): array
    {
        return [
            'id'         => (int) $this->get('id'),
            'user_id'    => (int) $this->get('user_id'),
            'name'       => $this->get('name'),
            'color'      => $this->get('color', '#10b981'),
            'notes_count' => (int) $this->get('notes_count', 0),
            'created_at' => $this->get('created_at'),
        ];
    }
}
