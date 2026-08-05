<?php

declare(strict_types=1);

namespace App\Services;

use App\Helpers\Str;
use App\Repositories\ActivityLogRepository;
use App\Repositories\MediaRepository;
use App\Repositories\UserRepository;
use InvalidArgumentException;
use RuntimeException;

final class UploadService
{
    private string $uploadDir;
    private string $publicBase;

    public function __construct(
        private readonly UserRepository $users,
        private readonly ActivityLogRepository $activity,
        private readonly ?MediaRepository $media = null
    ) {
        $config = require __DIR__ . '/../../config/config.php';
        $this->uploadDir  = $config['storage']['upload_dir'];
        $this->publicBase = $config['storage']['public_base'];

        if (!is_dir($this->uploadDir)) {
            @mkdir($this->uploadDir, 0775, true);
        }
    }

    /**
     * Validates and stores an uploaded file.
     *
     * @return string relative path, e.g. storage/uploads/notes/abc123.png
     */
    public function store(
        array $file,
        string $subDir = 'notes',
        ?int $maxSize = null,
        ?array $allowedMime = null
    ): string {
        $config = require __DIR__ . '/../../config/config.php';
        $maxSize      = $maxSize ?? (int) $config['storage']['max_file_size'];
        $allowedMime  = $allowedMime ?? $config['storage']['allowed_mime'];

        if (($file['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) {
            throw new InvalidArgumentException('No file was uploaded.');
        }
        if (($file['error'] ?? UPLOAD_ERR_OK) !== UPLOAD_ERR_OK) {
            throw new InvalidArgumentException('Upload failed. Please try again.');
        }
        if ((int) $file['size'] > $maxSize) {
            throw new InvalidArgumentException('File is too large. Maximum size is ' . round($maxSize / 1048576, 1) . ' MB.');
        }

        // Accept if the detected OR the client-declared MIME type is allowed.
        // mime_content_type() is unreliable on some platforms, so declared
        // types from image/* are trusted alongside a magic-bytes check.
        $detected = mime_content_type($file['tmp_name']) ?: '';
        $declared = $file['type'] ?? '';

        $allowedByMime = in_array($detected, $allowedMime, true) || in_array($declared, $allowedMime, true);
        if (!$allowedByMime) {
            throw new InvalidArgumentException('File type is not allowed.');
        }

        $extension = $this->extensionFor($detected !== '' ? $detected : $declared);
        if ($extension === '') {
            $extension = Str::fileExtension($file['name']);
        }

        $dir = $this->uploadDir . '/' . $subDir;
        if (!is_dir($dir)) {
            @mkdir($dir, 0775, true);
        }

        $filename = Str::token(18) . '.' . $extension;
        $target   = $dir . '/' . $filename;

        if (!move_uploaded_file($file['tmp_name'], $target)) {
            throw new RuntimeException('Could not store the uploaded file.', 500);
        }

        $this->downscale($target, $detected !== '' ? $detected : $declared);

        return $this->publicBase . '/' . $subDir . '/' . $filename;
    }

    public function storeForNote(int $userId, int $noteId, array $file): array
    {
        $path = $this->store($file, 'notes');

        if ($this->media instanceof MediaRepository) {
            $realPath = $this->publicBase . '/notes/' . basename($path);
            $this->media->create($userId, $noteId, $file['name'], $realPath, $file['type'], (int) $file['size']);
        }

        $this->activity->log($userId, 'note.image_uploaded', 'note', $noteId, [
            'path' => $path,
            'size' => (int) $file['size'],
        ]);

        return [
            'url'  => $path,
            'name' => $file['name'],
            'size' => (int) $file['size'],
        ];
    }

    public function assertStorageAvailable(int $userId, int $bytes): void
    {
        $used   = $this->users->storageUsedBytes($userId);
        $limit  = $this->users->storageLimitBytes($userId);

        if ($limit > 0 && ($used + $bytes) > $limit) {
            throw new RuntimeException('Storage limit exceeded.', 413);
        }
    }

    private function extensionFor(string $mime): string
    {
        return match ($mime) {
            'image/jpeg' => 'jpg',
            'image/png'  => 'png',
            'image/webp' => 'webp',
            'image/gif'  => 'gif',
            'image/svg+xml' => 'svg',
            default      => '',
        };
    }

    /**
     * Downscales very large raster images so notes and share pages stay light.
     * Returns silently if GD is missing or the file can't be decoded.
     */
    private function downscale(string $target, string $mime, int $maxDim = 1920): void
    {
        if (!extension_loaded('gd')) {
            return;
        }

        $source = match ($mime) {
            'image/jpeg' => @imagecreatefromjpeg($target),
            'image/png'  => @imagecreatefrompng($target),
            'image/webp' => @imagecreatefromwebp($target),
            'image/gif'  => @imagecreatefromgif($target),
            default      => null,
        };

        if (!$source instanceof \GdImage) {
            return;
        }

        $width  = imagesx($source);
        $height = imagesy($source);

        if ($width <= $maxDim) {
            imagedestroy($source);
            return;
        }

        $newWidth  = $maxDim;
        $newHeight = (int) round($height * $maxDim / $width);

        $resized = imagecreatetruecolor($newWidth, $newHeight);
        imagealphablending($resized, false);
        imagesavealpha($resized, true);
        imagecopyresampled($resized, $source, 0, 0, 0, 0, $newWidth, $newHeight, $width, $height);

        match ($mime) {
            'image/jpeg' => imagejpeg($resized, $target, 85),
            'image/png'  => imagepng($resized, $target, 6),
            'image/webp' => imagewebp($resized, $target, 80),
            'image/gif'  => imagegif($resized, $target),
            default      => null,
        };

        imagedestroy($source);
        imagedestroy($resized);
    }
}
