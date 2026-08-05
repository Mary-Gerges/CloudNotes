<?php

declare(strict_types=1);

namespace App\Validators;

use App\Helpers\Sanitizer;

final class TagValidator extends Validator
{
    public function validate(array $data): array
    {
        $this->required($data['name'] ?? null, 'name', 'tag name');

        $name = Sanitizer::text($data['name'] ?? '');
        if (mb_strlen($name) < 1 || mb_strlen($name) > 60) {
            $this->fail('name', 'Tag name must be between 1 and 60 characters.');
        }

        $color = $data['color'] ?? '#10b981';
        if (!$this->hexColor($color)) {
            $this->fail('color', 'Invalid color value.');
        }

        $this->assertValid('Unable to save tag.');

        return [
            'name'  => $name,
            'color' => strtolower($color),
        ];
    }
}
