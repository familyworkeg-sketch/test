<?php

namespace App\Services;

use App\Models\Post;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use RuntimeException;
use Spatie\Image\Enums\ImageDriver as ImageDriverEnum;
use Spatie\Image\Image;

class PostCoverImageService
{
    public function attach(Post $post, UploadedFile $uploadedFile): void
    {
        $post->clearMediaCollection('cover');

        $optimizedPath = $this->optimizeToAvif($uploadedFile);

        try {
            $post
                ->addMedia($optimizedPath)
                ->usingFileName(Str::uuid()->toString().'.avif')
                ->withCustomProperties([
                    'original_name' => $uploadedFile->getClientOriginalName(),
                    'original_mime' => $uploadedFile->getMimeType(),
                ])
                ->toMediaCollection('cover');
        } finally {
            if (is_file($optimizedPath)) {
                unlink($optimizedPath);
            }
        }
    }

    public function remove(Post $post): void
    {
        $post->clearMediaCollection('cover');
    }

    /**
     * @return string Absolute path to a temporary AVIF file.
     */
    public function optimizeToAvif(UploadedFile $uploadedFile): string
    {
        if (! $this->supportsAvif()) {
            throw new RuntimeException(
                'AVIF encoding is not available. Enable Imagick with AVIF support on this server.',
            );
        }

        $tempPath = tempnam(sys_get_temp_dir(), 'post_cover_');

        if ($tempPath === false) {
            throw new RuntimeException('Unable to create a temporary file for image optimization.');
        }

        $avifPath = $tempPath.'.avif';

        if (! rename($tempPath, $avifPath)) {
            throw new RuntimeException('Unable to prepare a temporary AVIF file.');
        }

        Image::useImageDriver(ImageDriverEnum::Imagick)
            ->loadFile($uploadedFile->getPathname())
            ->width(config('post.cover_max_width'))
            ->format('avif')
            ->quality(config('post.cover_avif_quality'))
            ->save($avifPath);

        return $avifPath;
    }

    public function supportsAvif(): bool
    {
        if (! extension_loaded('imagick')) {
            return false;
        }

        $formats = array_map('strtoupper', \Imagick::queryFormats('*'));

        return in_array('AVIF', $formats, true);
    }
}
