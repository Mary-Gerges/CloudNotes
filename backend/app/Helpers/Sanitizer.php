<?php

declare(strict_types=1);

namespace App\Helpers;

/**
 * Input sanitization utilities.
 */
final class Sanitizer
{
    /**
     * Trim and strip control characters from a string.
     */
    public static function text(mixed $value, int $maxLength = 0): string
    {
        if (!is_string($value) && !is_numeric($value)) {
            return '';
        }

        $value = trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F]/u', '', (string) $value) ?? '');

        if ($maxLength > 0 && mb_strlen($value) > $maxLength) {
            $value = mb_substr($value, 0, $maxLength);
        }

        return $value;
    }

    /**
     * Strip all HTML tags (safe plain-text extraction for search).
     */
    public static function plainText(mixed $value, int $maxLength = 0): string
    {
        $value = strip_tags((string) $value);
        $value = html_entity_decode($value, ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $value = self::text($value, $maxLength);
        return preg_replace('/\s+/u', ' ', $value) ?? '';
    }

    public static function email(mixed $value): string
    {
        return strtolower(trim((string) $value));
    }

    /**
     * @return int[] array of positive ints
     */
    public static function intArray(mixed $value): array
    {
        if (!is_array($value)) {
            return [];
        }
        return array_values(array_filter(array_map('intval', $value), fn (int $v) => $v > 0));
    }
}
