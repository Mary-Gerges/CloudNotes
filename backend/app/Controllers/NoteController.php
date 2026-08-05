<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Repositories\ActivityLogRepository;
use App\Repositories\FolderRepository;
use App\Repositories\MediaRepository;
use App\Repositories\NoteRepository;
use App\Repositories\ShareRepository;
use App\Repositories\TagRepository;
use App\Repositories\UserRepository;
use App\Services\MediaService;
use App\Services\NotificationService;
use App\Services\NoteService;
use App\Services\UploadService;
use App\Validators\NoteValidator;

final class NoteController extends Controller
{
    private NoteService $service;
    private NoteValidator $validator;
    private UploadService $uploader;
    private MediaService $mediaSweeper;

    public function __construct()
    {
        $notificationService = new NotificationService(new \App\Repositories\NotificationRepository());
        $activityRepo = new ActivityLogRepository();

        $this->service = new NoteService(
            new NoteRepository(),
            new FolderRepository(),
            new TagRepository(),
            new ShareRepository(),
            $notificationService,
            $activityRepo
        );
        $this->validator = new NoteValidator();
        $this->uploader = new UploadService(new UserRepository(), $activityRepo, new MediaRepository());
        $this->mediaSweeper = new MediaService(new MediaRepository(), new NoteRepository());
    }

    public function index(Request $request): void
    {
        $this->handle(function () use ($request) {
            $filters = $this->validator->validateFilters($request->query());
            $page = max(1, (int) $request->query('page', 1));
            $perPage = min(50, max(1, (int) $request->query('per_page', 24)));

            $result = $this->service->list($this->userId($request), $filters, $page, $perPage);

            Response::success($result['data'], 'Notes fetched.', 200, [
                'total'    => $result['total'],
                'page'     => $page,
                'per_page' => $result['per_page'],
            ]);
        });
    }

    public function show(Request $request): void
    {
        $this->handle(function () use ($request) {
            $access = $this->service->access($this->userId($request), (int) $request->param('id'));
            Response::success($access['note'], 'Note fetched.', 200, [
                'permission' => $access['permission'],
                'owned'      => $access['owned'],
            ]);
        });
    }

    public function store(Request $request): void
    {
        $this->handle(function () use ($request) {
            $data = $this->validator->validateCreate($request->all());
            $note = $this->service->create($this->userId($request), $data);
            $this->mediaSweeper->sweepOrphans($this->userId($request));
            Response::success($note, 'Note created.', 201);
        });
    }

    public function update(Request $request): void
    {
        $this->handle(function () use ($request) {
            $data = $this->validator->validateUpdate($request->all());
            $note = $this->service->update($this->userId($request), (int) $request->param('id'), $data);
            if ($note['user_id'] == $this->userId($request)) {
                $this->mediaSweeper->sweepOrphans($this->userId($request));
            }
            Response::success($note, 'Note updated.');
        });
    }

    public function destroy(Request $request): void
    {
        $this->handle(function () use ($request) {
            $this->service->delete($this->userId($request), (int) $request->param('id'));
            Response::success([], 'Note moved to trash.');
        });
    }

    public function archive(Request $request): void
    {
        $this->handle(function () use ($request) {
            $note = $this->service->archive($this->userId($request), (int) $request->param('id'), true);
            Response::success($note, 'Note archived.');
        });
    }

    public function unarchive(Request $request): void
    {
        $this->handle(function () use ($request) {
            $note = $this->service->archive($this->userId($request), (int) $request->param('id'), false);
            Response::success($note, 'Note restored from archive.');
        });
    }

    public function restore(Request $request): void
    {
        $this->handle(function () use ($request) {
            $note = $this->service->restore($this->userId($request), (int) $request->param('id'));
            Response::success($note, 'Note restored.');
        });
    }

    public function togglePin(Request $request): void
    {
        $this->handle(function () use ($request) {
            $note = $this->service->togglePin($this->userId($request), (int) $request->param('id'));
            Response::success($note, 'Pin toggled.');
        });
    }

    public function toggleFavorite(Request $request): void
    {
        $this->handle(function () use ($request) {
            $note = $this->service->toggleFavorite($this->userId($request), (int) $request->param('id'));
            Response::success($note, 'Favorite toggled.');
        });
    }

    public function duplicate(Request $request): void
    {
        $this->handle(function () use ($request) {
            $note = $this->service->duplicate($this->userId($request), (int) $request->param('id'));
            Response::success($note, 'Note duplicated.', 201);
        });
    }

    public function move(Request $request): void
    {
        $this->handle(function () use ($request) {
            $folderId = $request->input('folder_id') !== null && $request->input('folder_id') !== ''
                ? (int) $request->input('folder_id')
                : null;
            $note = $this->service->move($this->userId($request), (int) $request->param('id'), $folderId);
            Response::success($note, 'Note moved.');
        });
    }

    public function uploadImage(Request $request): void
    {
        $this->handle(function () use ($request) {
            $userId = $this->userId($request);
            $noteId = (int) $request->param('id');

            // Verify the user can edit this note.
            $this->service->access($userId, $noteId);

            $file = $request->file('image');
            if (!is_array($file)) {
                Response::error('No image uploaded.', 422);
            }

            $result = $this->uploader->storeForNote($userId, $noteId, $file);
            Response::success($result, 'Image uploaded.', 201);
        });
    }

    public function createShareLink(Request $request): void
    {
        $this->handle(function () use ($request) {
            $result = $this->service->createShareLink(
                $this->userId($request),
                (int) $request->param('id')
            );
            Response::success($result, 'Share link created.', 201);
        });
    }

    public function revokeShareLink(Request $request): void
    {
        $this->handle(function () use ($request) {
            $this->service->revokeShareLink(
                $this->userId($request),
                (int) $request->param('id')
            );
            Response::success([], 'Share link revoked.');
        });
    }

    public function publicNote(Request $request): void
    {
        $this->handle(function () use ($request) {
            $note = $this->service->publicNote((string) $request->param('token'));
            Response::success($note, 'Note fetched.');
        });
    }
}
