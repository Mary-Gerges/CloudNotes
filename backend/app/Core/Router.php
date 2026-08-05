<?php

declare(strict_types=1);

namespace App\Core;

use App\Core\Response;

/**
 * Thin regex-based HTTP router.
 *
 * Routes are declared in routes/api.php as:
 *   $router->get('/notes', [NoteController::class, 'index'], ['auth']);
 */
final class Router
{
    private array $routes = [];

    public function __construct(private array $middleware = [])
    {
    }

    public function get(string $pattern, callable|array $handler, array $middleware = []): void
    {
        $this->add('GET', $pattern, $handler, $middleware);
    }

    public function post(string $pattern, callable|array $handler, array $middleware = []): void
    {
        $this->add('POST', $pattern, $handler, $middleware);
    }

    public function put(string $pattern, callable|array $handler, array $middleware = []): void
    {
        $this->add('PUT', $pattern, $handler, $middleware);
    }

    public function patch(string $pattern, callable|array $handler, array $middleware = []): void
    {
        $this->add('PATCH', $pattern, $handler, $middleware);
    }

    public function delete(string $pattern, callable|array $handler, array $middleware = []): void
    {
        $this->add('DELETE', $pattern, $handler, $middleware);
    }

    public function group(array $middleware, callable $callback): void
    {
        $saved = $this->middleware;
        $this->middleware = array_merge($this->middleware, $middleware);
        $callback($this);
        $this->middleware = $saved;
    }

    private function add(string $method, string $pattern, callable|array $handler, array $middleware): void
    {
        $this->routes[] = [
            'method'     => $method,
            'pattern'    => $pattern,
            'handler'    => $handler,
            'middleware' => array_merge($this->middleware, $middleware),
        ];
    }

    public function dispatch(Request $request): void
    {
        $path    = $request->path();
        $method  = $request->method();
        $matched = false;

        foreach ($this->routes as $route) {
            if ($route['method'] !== $method && !($method === 'OPTIONS')) {
                continue;
            }

            $pattern = '#^' . preg_replace('/\{(\w+)\}/', '(?P<$1>[^/]+)', $route['pattern']) . '$#';
            if (!preg_match($pattern, $path, $matches)) {
                continue;
            }

            $matched = true;

            if ($method === 'OPTIONS') {
                Response::json(['success' => true], 204);
            }

            foreach ($matches as $key => $value) {
                if (is_string($key)) {
                    $request->setRouteParam($key, $value);
                }
            }

            $this->runMiddleware($route['middleware'], $request);
            $this->invoke($route['handler'], $request);

            return;
        }

        if (!$matched) {
            Response::notFound('Route not found.');
        }
    }

    private function runMiddleware(array $middleware, Request $request): void
    {
        foreach ($middleware as $entry) {
            if (is_callable($entry)) {
                $entry($request);
            } else {
                (new $entry())->handle($request);
            }
        }
    }

    private function invoke(callable|array $handler, Request $request): void
    {
        if (is_array($handler)) {
            [$class, $method] = $handler;
            $controller = new $class();
            $controller->{$method}($request);
            return;
        }

        $handler($request);
    }
}
