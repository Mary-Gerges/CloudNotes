<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Repositories\ActivityLogRepository;
use App\Repositories\MediaRepository;
use App\Repositories\UserRepository;
use App\Services\UploadService;

final class UploadController extends Controller
{
    private UploadService $uploader;
    private ActivityLogRepository $activity;
    private MediaRepository $media;

    public function __construct()
    {
        $this->activity = new ActivityLogRepository();
        $this->media    = new MediaRepository();
        $this->uploader = new UploadService(new UserRepository(), $this->activity, $this->media);
    }

    /**
     * Stores an image without requiring a note yet (e.g. pasted while a
     * brand-new note is still being created in the editor).
     */
    public function image(Request $request): void
    {
        $this->handle(function () use ($request) {
            $userId = $this->userId($request);

            $file = $request->file('image');
            if (!is_array($file)) {
                Response::error('No image uploaded.', 422);
            }

            $path = $this->uploader->store($file, 'notes');

            $this->media->create($userId, null, $file['name'], $path, $file['type'], (int) $file['size']);
            $this->activity->log($userId, 'note.image_uploaded', 'note', null, [
                'path' => $path,
                'size' => (int) $file['size'],
            ]);

            Response::success([
                'url'  => $path,
                'name' => $file['name'],
                'size' => (int) $file['size'],
            ], 'Image uploaded.', 201);
        });
    }
}
