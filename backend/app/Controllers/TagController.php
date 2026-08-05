<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Repositories\ActivityLogRepository;
use App\Repositories\TagRepository;
use App\Services\TagService;
use App\Validators\TagValidator;

final class TagController extends Controller
{
    private TagService $service;
    private TagValidator $validator;

    public function __construct()
    {
        $this->service   = new TagService(new TagRepository(), new ActivityLogRepository());
        $this->validator = new TagValidator();
    }

    public function index(Request $request): void
    {
        $this->handle(function () use ($request) {
            Response::success($this->service->list($this->userId($request)), 'Tags fetched.');
        });
    }

    public function store(Request $request): void
    {
        $this->handle(function () use ($request) {
            $data = $this->validator->validate($request->all());
            $tag = $this->service->create($this->userId($request), $data['name'], $data['color']);
            Response::success($tag, 'Tag created.', 201);
        });
    }

    public function update(Request $request): void
    {
        $this->handle(function () use ($request) {
            $data = $this->validator->validate($request->all());
            $tag = $this->service->update($this->userId($request), (int) $request->param('id'), $data['name'], $data['color']);
            Response::success($tag, 'Tag updated.');
        });
    }

    public function destroy(Request $request): void
    {
        $this->handle(function () use ($request) {
            $this->service->delete($this->userId($request), (int) $request->param('id'));
            Response::success([], 'Tag deleted.');
        });
    }
}
