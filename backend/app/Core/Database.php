<?php

declare(strict_types=1);

namespace App\Core;

use PDO;

/**
 * Singleton PDO connection factory.
 */
final class Database
{
    private static ?PDO $instance = null;

    private function __construct()
    {
    }

    public static function connection(): PDO
    {
        if (self::$instance instanceof PDO) {
            return self::$instance;
        }

        $config = require __DIR__ . '/../../config/database.php';

        $dsn = sprintf(
            '%s:host=%s;port=%s;dbname=%s;charset=%s',
            $config['driver'],
            $config['host'],
            $config['port'],
            $config['database'],
            $config['charset']
        );

        self::$instance = new PDO($dsn, $config['username'], $config['password'], $config['options']);

        return self::$instance;
    }

    public static function reset(): void
    {
        self::$instance = null;
    }
}
