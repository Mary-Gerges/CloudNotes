<?php

declare(strict_types=1);

namespace App\Models;

final class SharedNote extends Model
{
    public const PERMISSION_VIEW = 'view';
    public const PERMISSION_EDIT = 'edit';

    public function toArray(): array
    {
        return [
            'id'          => (int) $this->get('id'),
            'note_id'     => (int) $this->get('note_id'),
            'owner_id'    => (int) $this->get('owner_id'),
            'user_id'     => (int) $this->get('user_id'),
            'permission'  => $this->get('permission', self::PERMISSION_VIEW),
            'status'      => $this->get('status', 'accepted'),
            'note'        => $this->get('note'),
            'owner'       => $this->get('owner'),
            'shared_with' => $this->get('shared_with'),
            'created_at'  => $this->get('created_at'),
        ];
    }
}
