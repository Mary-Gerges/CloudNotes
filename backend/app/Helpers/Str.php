<?php

declare(strict_types=1);

namespace App\Helpers;

/**
 * Small string utilities.
 */
final class Str
{
    public static function random(int $length = 32): string
    {
        return bin2hex(random_bytes(max(4, (int) ceil($length / 2))));
    }

    /**
     * Generates a URL-safe random token.
     */
    public static function token(int $length = 32): string
    {
        return rtrim(strtr(base64_encode(random_bytes($length)), '+/', '-_'), '=');
    }

    public static function truncate(string $value, int $length = 80, string $suffix = '…'): string
    {
        if (mb_strlen($value) <= $length) {
            return $value;
        }
        return rtrim(mb_substr($value, 0, $length)) . $suffix;
    }

    public static function toSlug(string $value): string
    {
        return strtolower(trim(preg_replace('/[^A-Za-z0-9]+/', '-', $value) ?? ''));
    }

    public static function fileExtension(string $filename): string
    {
        $dot = strrpos($filename, '.');
        return $dot === false ? '' : strtolower(substr($filename, $dot + 1));
    }
}
