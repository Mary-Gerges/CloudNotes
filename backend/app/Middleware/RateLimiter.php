<?php

declare(strict_types=1);

namespace App\Middleware;

use App\Core\Request;
use App\Core\Response;

/**
 * Sliding-window IP based rate limiter backed by small JSON files.
 */
final class RateLimiter
{
    private string $storageDir;
    private int $maxRequests;
    private int $windowSeconds;

    public function __construct(int $maxRequests, int $windowSeconds)
    {
        $this->storageDir    = __DIR__ . '/../../storage/rate_limits';
        $this->maxRequests   = $maxRequests;
        $this->windowSeconds = $windowSeconds;
    }

    public function handle(Request $request): void
    {
        if (!is_dir($this->storageDir)) {
            @mkdir($this->storageDir, 0775, true);
        }

        $key = $this->keyFor($request);
        $now = time();

        $window = floor($now / $this->windowSeconds) * $this->windowSeconds;
        $file   = $this->storageDir . '/' . $key . '.json';

        $data = is_file($file) ? json_decode((string) file_get_contents($file), true) : null;
        $count = 0;

        if (is_array($data) && ($data['window'] ?? 0) === $window) {
            $count = (int) ($data['count'] ?? 0);
        }

        if ($count >= $this->maxRequests) {
            $retryAfter = $window + $this->windowSeconds - $now;
            header('Retry-After: ' . max(1, $retryAfter));
            Response::error('Too many requests. Please slow down.', 429);
        }

        $data = ['window' => $window, 'count' => $count + 1];
        @file_put_contents($file, json_encode($data), LOCK_EX);
    }

    private function keyFor(Request $request): string
    {
        $identity = $request->ip();
        if ($request->userId() > 0) {
            $identity .= '-u' . $request->userId();
        }
        return 'rl-' . hash('sha256', $identity);
    }
}
