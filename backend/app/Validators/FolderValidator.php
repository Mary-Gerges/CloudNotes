<?php

declare(strict_types=1);

namespace App\Validators;

use App\Helpers\Sanitizer;

final class FolderValidator extends Validator
{
    public function validate(array $data): array
    {
        $this->required($data['name'] ?? null, 'name', 'folder name');

        $name = Sanitizer::text($data['name'] ?? '');
        if (mb_strlen($name) < 1 || mb_strlen($name) > 150) {
            $this->fail('name', 'Folder name must be between 1 and 150 characters.');
        }

        $color = $data['color'] ?? '#6366f1';
        if (!$this->hexColor($color)) {
            $this->fail('color', 'Invalid color value.');
        }

        $parentId = null;
        if (isset($data['parent_id']) && $data['parent_id'] !== null && $data['parent_id'] !== '') {
            $parentId = (int) $data['parent_id'];
            if ($parentId <= 0) {
                $this->fail('parent_id', 'Invalid parent folder.');
            }
        }

        $this->assertValid('Unable to save folder.');

        return [
            'name'      => $name,
            'parent_id' => $parentId,
            'color'     => strtolower($color),
        ];
    }
}
