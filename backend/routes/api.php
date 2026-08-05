<?php

declare(strict_types=1);

use App\Controllers\AdminController;
use App\Controllers\AuthController;
use App\Controllers\DashboardController;
use App\Controllers\FolderController;
use App\Controllers\NoteController;
use App\Controllers\NotificationController;
use App\Controllers\ShareController;
use App\Controllers\TagController;
use App\Controllers\UploadController;
use App\Controllers\UserController;
use App\Core\Router;
use App\Middleware\AdminMiddleware;
use App\Middleware\AuthMiddleware;
use App\Middleware\RateLimiter;

/**
 * CloudNotes API route definitions.
 *
 * @param Router $router
 */
return static function (Router $router): void {

    // ------------------------------------------------------------------
    // Public: authentication
    // ------------------------------------------------------------------
    $router->post('/api/auth/register', [AuthController::class, 'register'], [
        fn ($r) => (new RateLimiter(10, 60))->handle($r),
    ]);
    $router->post('/api/auth/login', [AuthController::class, 'login'], [
        fn ($r) => (new RateLimiter(20, 60))->handle($r),
    ]);
    $router->post('/api/auth/refresh', [AuthController::class, 'refresh'], [
        fn ($r) => (new RateLimiter(30, 60))->handle($r),
    ]);
    $router->post('/api/auth/forgot-password', [AuthController::class, 'forgotPassword'], [
        fn ($r) => (new RateLimiter(5, 60))->handle($r),
    ]);
    $router->post('/api/auth/reset-password', [AuthController::class, 'resetPassword'], [
        fn ($r) => (new RateLimiter(5, 60))->handle($r),
    ]);

    // ------------------------------------------------------------------
    // Authenticated: auth & profile
    // ------------------------------------------------------------------
    $router->group([AuthMiddleware::class], static function (Router $router): void {
        $router->post('/api/auth/logout', [AuthController::class, 'logout']);
        $router->get('/api/auth/me', [AuthController::class, 'me']);

        $router->get('/api/users/profile', [UserController::class, 'profile']);
        $router->put('/api/users/profile', [UserController::class, 'updateProfile']);
        $router->put('/api/users/password', [UserController::class, 'changePassword']);
        $router->post('/api/users/avatar', [UserController::class, 'uploadAvatar']);
        $router->post('/api/uploads/images', [UploadController::class, 'image']);
    });

    // ------------------------------------------------------------------
    // Authenticated: notes
    // ------------------------------------------------------------------
    $router->group([AuthMiddleware::class], static function (Router $router): void {
        $router->get('/api/notes', [NoteController::class, 'index']);
        $router->post('/api/notes', [NoteController::class, 'store']);
        $router->get('/api/notes/{id}', [NoteController::class, 'show']);
        $router->put('/api/notes/{id}', [NoteController::class, 'update']);
        $router->delete('/api/notes/{id}', [NoteController::class, 'destroy']);
        $router->post('/api/notes/{id}/archive', [NoteController::class, 'archive']);
        $router->post('/api/notes/{id}/unarchive', [NoteController::class, 'unarchive']);
        $router->post('/api/notes/{id}/restore', [NoteController::class, 'restore']);
        $router->post('/api/notes/{id}/pin', [NoteController::class, 'togglePin']);
        $router->post('/api/notes/{id}/favorite', [NoteController::class, 'toggleFavorite']);
        $router->post('/api/notes/{id}/duplicate', [NoteController::class, 'duplicate']);
        $router->post('/api/notes/{id}/move', [NoteController::class, 'move']);
        $router->post('/api/notes/{id}/upload-image', [NoteController::class, 'uploadImage']);
        $router->post('/api/notes/{id}/share-link', [NoteController::class, 'createShareLink']);
        $router->delete('/api/notes/{id}/share-link', [NoteController::class, 'revokeShareLink']);
    });

    // ------------------------------------------------------------------
    // Public: shared notes (share-by-link)
    // ------------------------------------------------------------------
    $router->get('/api/shared/{token}', [NoteController::class, 'publicNote']);

    // ------------------------------------------------------------------
    // Authenticated: sharing
    // ------------------------------------------------------------------
    $router->group([AuthMiddleware::class], static function (Router $router): void {
        $router->get('/api/shares/with-me', [ShareController::class, 'sharedWithMe']);
        $router->get('/api/shares/by-me', [ShareController::class, 'sharedByMe']);
        $router->post('/api/notes/{id}/share', [ShareController::class, 'share']);
        $router->put('/api/shares/{id}', [ShareController::class, 'updatePermission']);
        $router->delete('/api/shares/{id}', [ShareController::class, 'revoke']);
    });

    // ------------------------------------------------------------------
    // Authenticated: folders & tags
    // ------------------------------------------------------------------
    $router->group([AuthMiddleware::class], static function (Router $router): void {
        $router->get('/api/folders', [FolderController::class, 'index']);
        $router->post('/api/folders', [FolderController::class, 'store']);
        $router->put('/api/folders/{id}', [FolderController::class, 'update']);
        $router->delete('/api/folders/{id}', [FolderController::class, 'destroy']);

        $router->get('/api/tags', [TagController::class, 'index']);
        $router->post('/api/tags', [TagController::class, 'store']);
        $router->put('/api/tags/{id}', [TagController::class, 'update']);
        $router->delete('/api/tags/{id}', [TagController::class, 'destroy']);
    });

    // ------------------------------------------------------------------
    // Authenticated: notifications & dashboard
    // ------------------------------------------------------------------
    $router->group([AuthMiddleware::class], static function (Router $router): void {
        $router->get('/api/notifications', [NotificationController::class, 'index']);
        $router->get('/api/notifications/unread-count', [NotificationController::class, 'unreadCount']);
        $router->put('/api/notifications/{id}/read', [NotificationController::class, 'markRead']);
        $router->put('/api/notifications/read-all', [NotificationController::class, 'markAllRead']);

        $router->get('/api/dashboard', [DashboardController::class, 'index']);
    });

    // ------------------------------------------------------------------
    // Admin
    // ------------------------------------------------------------------
    $router->group([AuthMiddleware::class, AdminMiddleware::class], static function (Router $router): void {
        $router->get('/api/admin/stats', [AdminController::class, 'stats']);
        $router->get('/api/admin/users', [AdminController::class, 'users']);
        $router->put('/api/admin/users/{id}', [AdminController::class, 'updateUser']);
        $router->delete('/api/admin/users/{id}', [AdminController::class, 'deleteUser']);
        $router->get('/api/admin/storage', [AdminController::class, 'storage']);
        $router->get('/api/admin/logs', [AdminController::class, 'logs']);
    });

    // ------------------------------------------------------------------
    // Health check
    // ------------------------------------------------------------------
    $router->get('/api/health', static function (): void {
        \App\Core\Response::success([
            'status'  => 'ok',
            'app'     => 'CloudNotes',
            'time'    => date('c'),
        ], 'API is healthy.');
    });
};
