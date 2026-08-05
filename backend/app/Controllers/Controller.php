<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Validators\ValidationException;
use InvalidArgumentException;
use RuntimeException;
use Throwable;

/**
 * Base controller with a uniform error-to-response mapping.
 */
abstract class Controller
{
    protected function user(Request $request): array
    {
        return $request->attribute('user', []);
    }

    protected function userId(Request $request): int
    {
        return $request->userId();
    }

    /**
     * Wraps an action, converting domain exceptions to JSON responses.
     */
    protected function handle(callable $action): void
    {
        try {
            $action();
        } catch (ValidationException $e) {
            Response::error($e->getMessage(), $e->getCode(), $e->errors());
        } catch (InvalidArgumentException $e) {
            self::log($e);
            Response::error($e->getMessage(), $this->httpStatus($e));
        } catch (RuntimeException $e) {
            self::log($e);
            $config = require __DIR__ . '/../../config/config.php';
            $debug = (bool) ($config['app']['debug'] ?? false);
            $errors = $debug ? ['file' => $e->getFile(), 'line' => $e->getLine()] : null;
            Response::error($e->getMessage(), $this->httpStatus($e), $errors);
        } catch (Throwable $e) {
            self::log($e);
            error_log('[CloudNotes] Unhandled: ' . $e->getMessage());
            Response::error('Something went wrong. Please try again.', 500);
        }
    }

    private static function log(Throwable $e): void
    {
        error_log('[CloudNotes] ' . $e->getMessage() . ' in ' . $e->getFile() . ':' . $e->getLine());
    }

    private function httpStatus(Throwable $e): int
    {
        $code = $e->getCode();
        if ($code >= 400 && $code <= 499) {
            return $code;
        }
        if ($code >= 500 && $code <= 599) {
            return $code;
        }
        return 400;
    }
}
