<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Repositories\ActivityLogRepository;
use App\Repositories\FolderRepository;
use App\Services\FolderService;
use App\Validators\FolderValidator;

final class FolderController extends Controller
{
    private FolderService $service;
    private FolderValidator $validator;

    public function __construct()
    {
        $this->service   = new FolderService(new FolderRepository(), new ActivityLogRepository());
        $this->validator = new FolderValidator();
    }

    public function index(Request $request): void
    {
        $this->handle(function () use ($request) {
            $flat = (bool) $request->query('flat', 0);
            $repo = new FolderRepository();
            $data = $flat ? $repo->flat($this->userId($request)) : $this->service->tree($this->userId($request));
            Response::success($data, 'Folders fetched.');
        });
    }

    public function store(Request $request): void
    {
        $this->handle(function () use ($request) {
            $data = $this->validator->validate($request->all());
            $folder = $this->service->create($this->userId($request), $data['name'], $data['parent_id'], $data['color']);
            Response::success($folder, 'Folder created.', 201);
        });
    }

    public function update(Request $request): void
    {
        $this->handle(function () use ($request) {
            $data = $this->validator->validate($request->all());
            $folder = $this->service->update(
                $this->userId($request),
                (int) $request->param('id'),
                $data['name'],
                $data['parent_id'],
                $data['color']
            );
            Response::success($folder, 'Folder updated.');
        });
    }

    public function destroy(Request $request): void
    {
        $this->handle(function () use ($request) {
            $this->service->delete($this->userId($request), (int) $request->param('id'));
            Response::success([], 'Folder deleted. Its notes were moved to All Notes.');
        });
    }
}
