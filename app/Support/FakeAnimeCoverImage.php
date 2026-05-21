<?php

namespace App\Support;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class FakeAnimeCoverImage
{
    private const int MAX_BYTES = 5_000_000;

    private const int API_TIMEOUT_SECONDS = 3;

    private const int IMAGE_TIMEOUT_SECONDS = 10;

    /**
     * @var list<string>
     */
    private const array NEKOS_BEST_ENDPOINTS = [
        'https://nekos.best/api/v2/neko',
        'https://nekos.best/api/v2/waifu',
        'https://nekos.best/api/v2/husbando',
    ];

    /**
     * @return array{data: string, mime: string, filename: string}
     */
    public function fetch(): array
    {
        return $this->fetchFromNekosBest()
            ?? $this->localFallbackPayload();
    }

    /**
     * @return array{data: string, mime: string, filename: string}|null
     */
    private function fetchFromNekosBest(): ?array
    {
        foreach (collect(self::NEKOS_BEST_ENDPOINTS)->shuffle() as $endpoint) {
            $imageUrl = $this->resolveNekosBestImageUrl($endpoint);

            if ($imageUrl === null) {
                continue;
            }

            $payload = $this->downloadAsPayload($imageUrl);

            if ($payload !== null) {
                return $payload;
            }
        }

        return null;
    }

    private function resolveNekosBestImageUrl(string $endpoint): ?string
    {
        $response = $this->httpGet($endpoint, json: true, timeout: self::API_TIMEOUT_SECONDS);

        if ($response === null || ! $response->successful()) {
            return null;
        }

        $url = $response->json('results.0.url');

        return is_string($url) && $url !== '' ? $url : null;
    }

    /**
     * @return array{data: string, mime: string, filename: string}
     */
    private function localFallbackPayload(): array
    {
        $paths = glob(public_path('sample-data/anime-cover-*.jpg')) ?: [];

        if ($paths !== []) {
            $path = $paths[array_rand($paths)];

            $body = file_get_contents($path);

            if ($body !== false && $body !== '') {
                return [
                    'data' => base64_encode($body),
                    'mime' => 'image/jpeg',
                    'filename' => 'anime-cover-'.Str::lower(Str::random(6)).'.jpg',
                ];
            }
        }

        $legacyPath = public_path('sample-data/anime-cover.jpg');

        if (is_readable($legacyPath)) {
            $body = file_get_contents($legacyPath);

            if ($body !== false && $body !== '') {
                return [
                    'data' => base64_encode($body),
                    'mime' => 'image/jpeg',
                    'filename' => 'anime-cover-'.Str::lower(Str::random(6)).'.jpg',
                ];
            }
        }

        return $this->embeddedFallbackPayload();
    }

    /**
     * Tiny JPEG used only if the bundled sample file is missing.
     *
     * @return array{data: string, mime: string, filename: string}
     */
    private function embeddedFallbackPayload(): array
    {
        $body = base64_decode(
            '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDAREAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAb/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k=',
            true,
        );

        return [
            'data' => base64_encode($body),
            'mime' => 'image/jpeg',
            'filename' => 'anime-cover.jpg',
        ];
    }

    /**
     * @return array{data: string, mime: string, filename: string}|null
     */
    private function downloadAsPayload(string $imageUrl): ?array
    {
        $response = $this->httpGet($imageUrl, timeout: self::IMAGE_TIMEOUT_SECONDS);

        if ($response === null || ! $response->successful()) {
            return null;
        }

        $body = $response->body();

        if ($body === '' || strlen($body) > self::MAX_BYTES) {
            return null;
        }

        $mime = $this->normalizeMime($response->header('Content-Type'), $imageUrl);
        $extension = $this->extensionForMime($mime);

        return [
            'data' => base64_encode($body),
            'mime' => $mime,
            'filename' => 'anime-cover-'.Str::lower(Str::random(6)).'.'.$extension,
        ];
    }

    private function httpGet(string $url, bool $json = false, int $timeout = self::API_TIMEOUT_SECONDS): ?Response
    {
        try {
            $pending = Http::timeout($timeout)->retry(
                times: 1,
                sleepMilliseconds: 100,
                when: fn ($exception) => $exception instanceof ConnectionException,
                throw: false,
            );

            if ($json) {
                $pending = $pending->acceptJson();
            }

            return $pending->get($url);
        } catch (ConnectionException|RequestException) {
            return null;
        }
    }

    private function normalizeMime(?string $contentType, string $url): string
    {
        if (is_string($contentType) && str_contains($contentType, '/')) {
            return Str::before($contentType, ';');
        }

        return match (true) {
            Str::endsWith(Str::lower($url), '.png') => 'image/png',
            Str::endsWith(Str::lower($url), '.webp') => 'image/webp',
            Str::endsWith(Str::lower($url), '.gif') => 'image/gif',
            default => 'image/jpeg',
        };
    }

    private function extensionForMime(string $mime): string
    {
        return match ($mime) {
            'image/png' => 'png',
            'image/webp' => 'webp',
            'image/gif' => 'gif',
            default => 'jpg',
        };
    }
}
