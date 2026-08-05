<?php

declare(strict_types=1);

namespace App\Validators;

use RuntimeException;

/**
 * Thrown when request validation fails.
 */
final class ValidationException extends RuntimeException
{
    /**
     * @param array<string, string> $errors field => message
     */
    public function __construct(
        string $message,
        private readonly array $errors = [],
        int $code = 422
    ) {
        parent::__construct($message, $code);
    }

    public function errors(): array
    {
        return $this->errors;
    }
}
