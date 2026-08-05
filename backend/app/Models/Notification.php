<?php

declare(strict_types=1);

namespace App\Models;

final class Notification extends Model
{
    public function toArray(): array
    {
        return [
            'id'           => (int) $this->get('id'),
            'user_id'      => (int) $this->get('user_id'),
            'type'         => $this->get('type'),
            'title'        => $this->get('title'),
            'message'      => $this->get('message'),
            'reference_id' => $this->get('reference_id') !== null ? (int) $this->get('reference_id') : null,
            'is_read'      => (int) $this->get('is_read', 0),
            'created_at'   => $this->get('created_at'),
        ];
    }
}
