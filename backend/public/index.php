<?php

declare(strict_types=1);

/**
 * CloudNotes front controller.
 *
 * Document root: backend/public
 * All API traffic is routed here via .htaccess (Apache) or the built-in
 * PHP dev server (composer serve).
 */

use App\Core\App;
use App\Helpers\Env;

define('CN_START', microtime(true));

require __DIR__ . '/../vendor/autoload.php';

Env::load(__DIR__ . '/../.env');

// Fallback constants so env vars can override config files.
if (getenv('DB_DATABASE')) {
    $_ENV['DB_DATABASE'] = getenv('DB_DATABASE');
}

$app = new App();
$app->run();
