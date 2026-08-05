<?php

declare(strict_types=1);

namespace App\Validators;

use App\Helpers\Sanitizer;

/**
 * Tiny declarative validation base.
 */
abstract class Validator
{
    protected array $errors = [];

    protected function fail(string $field, string $message): void
    {
        $this->errors[$field] = $message;
    }

    protected function assertValid(string $message = 'Validation failed.'): void
    {
        if ($this->errors !== []) {
            throw new ValidationException($message, $this->errors);
        }
    }

    protected function required(mixed $value, string $field, string $label = ''): void
    {
        $label = $label !== '' ? $label : $field;
        if ($value === null || (is_string($value) && trim($value) === '')) {
            $this->fail($field, "The {$label} field is required.");
        }
    }

    protected function email(string $value): bool
    {
        return filter_var(Sanitizer::email($value), FILTER_VALIDATE_EMAIL) !== false;
    }

    protected function password(string $value, string $field = 'password'): bool
    {
        return strlen($value) >= 8
            && preg_match('/[A-Za-z]/', $value)
            && preg_match('/\d/', $value);
    }

    protected function hexColor(mixed $value): bool
    {
        return is_string($value) && preg_match('/^#[0-9a-fA-F]{6}$/', $value) === 1;
    }
}
