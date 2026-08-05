<?php

declare(strict_types=1);

namespace App\Core;

use RuntimeException;

/**
 * Lightweight, dependency-free JSON Web Token implementation (HS256).
 */
final class JwtHandler
{
    private const ALGORITHMS = ['HS256' => 'sha256', 'HS384' => 'sha384', 'HS512' => 'sha512'];

    public static function issue(array $claims, int $ttl, string $secret, string $algorithm = 'HS256'): string
    {
        $now = time();

        $header = self::base64UrlEncode(json_encode([
            'alg' => $algorithm,
            'typ' => 'JWT',
        ], JSON_THROW_ON_ERROR));

        $payload = self::base64UrlEncode(json_encode(array_merge($claims, [
            'iat' => $now,
            'exp' => $now + $ttl,
        ]), JSON_THROW_ON_ERROR));

        $signature = self::sign($header, $payload, $secret, $algorithm);

        return $header . '.' . $payload . '.' . $signature;
    }

    /**
     * @throws RuntimeException when invalid or expired.
     */
    public static function verify(string $token, string $secret): array
    {
        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            throw new RuntimeException('Malformed token.');
        }

        [$header, $payload, $signature] = $parts;

        $headerData = json_decode(self::base64UrlDecode($header), true);
        if (!is_array($headerData) || !isset($headerData['alg'])) {
            throw new RuntimeException('Invalid token header.');
        }

        $algorithm = $headerData['alg'];
        if (!isset(self::ALGORITHMS[$algorithm])) {
            throw new RuntimeException('Unsupported algorithm.');
        }

        $expected = self::sign($header, $payload, $secret, $algorithm);
        if (!hash_equals($expected, $signature)) {
            throw new RuntimeException('Invalid signature.');
        }

        $claims = json_decode(self::base64UrlDecode($payload), true);
        if (!is_array($claims) || !isset($claims['exp'])) {
            throw new RuntimeException('Invalid token payload.');
        }

        if ($claims['exp'] < time()) {
            throw new RuntimeException('Token expired.');
        }

        return $claims;
    }

    public static function isValid(string $token, string $secret): bool
    {
        try {
            self::verify($token, $secret);
            return true;
        } catch (RuntimeException) {
            return false;
        }
    }

    private static function sign(string $header, string $payload, string $secret, string $algorithm): string
    {
        return self::base64UrlEncode(hash_hmac(self::ALGORITHMS[$algorithm], $header . '.' . $payload, $secret, true));
    }

    private static function base64UrlEncode(string $data): string
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    private static function base64UrlDecode(string $data): string
    {
        $data = strtr($data, '-_', '+/');
        $remainder = strlen($data) % 4;
        if ($remainder > 0) {
            $data .= str_repeat('=', 4 - $remainder);
        }
        return (string) base64_decode($data, true);
    }
}
