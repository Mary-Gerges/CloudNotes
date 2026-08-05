<?php

declare(strict_types=1);

namespace App\Core;

use App\Core\Response;
use App\Middleware\CorsMiddleware;

/**
 * Application bootstrap: wires configuration, CORS, rate limiting,
 * routing and exception handling.
 */
final class App
{
    private array $config;
    private Router $router;

    public function __construct()
    {
        $this->config = require __DIR__ . '/../../config/config.php';
        $this->router = new Router();

        date_default_timezone_set($this->config['app']['timezone'] ?? 'UTC');
    }

    public function run(): void
    {
        try {
            $request = Request::capture();

            (new CorsMiddleware())->handle($request);

            $routes = require __DIR__ . '/../../routes/api.php';
            $routes($this->router);

            $this->router->dispatch($request);
        } catch (\Throwable $e) {
            $this->handleException($e);
        }
    }

    private function handleException(\Throwable $e): void
    {
        $debug = (bool) ($this->config['app']['debug'] ?? true);

        $this->logError($e);

        if ($debug) {
            Response::error($e->getMessage(), 500, [
                'file' => $e->getFile(),
                'line' => $e->getLine(),
            ]);
        }

        Response::error('Internal server error.', 500);
    }

    private function logError(\Throwable $e): void
    {
        $line = sprintf(
            "[%s] %s in %s:%d\n%s\n",
            date('Y-m-d H:i:s'),
            $e->getMessage(),
            $e->getFile(),
            $e->getLine(),
            $e->getTraceAsString()
        );

        $dir = __DIR__ . '/../../storage/logs';
        if (!is_dir($dir)) {
            @mkdir($dir, 0775, true);
        }
        @file_put_contents($dir . '/app.log', $line, FILE_APPEND);
    }
}
