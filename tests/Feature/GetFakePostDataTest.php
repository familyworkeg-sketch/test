<?php

use App\Models\User;
use Illuminate\Support\Facades\Http;

test('fake post data endpoint returns title content and anime cover image from api', function () {
    $user = User::factory()->create();
    $jpeg = base64_decode(
        '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDAREAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAb/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k=',
        true,
    );

    Http::fake(function ($request) use ($jpeg) {
        $url = $request->url();

        if (str_ends_with($url, 'sample.jpg')) {
            return Http::response($jpeg, 200, [
                'Content-Type' => 'image/jpeg',
            ]);
        }

        if (str_contains($url, 'nekos.best/api/v2')) {
            return Http::response([
                'results' => [
                    ['url' => 'https://nekos.best/api/v2/neko/sample.jpg'],
                ],
            ]);
        }

        return Http::response([], 404);
    });

    $response = $this->actingAs($user)->getJson(route('posts.fake.data'));

    $response->assertSuccessful()
        ->assertJsonStructure([
            'title',
            'content',
            'image' => ['data', 'mime', 'filename'],
        ]);

    expect($response->json('image.mime'))->toBe('image/jpeg')
        ->and(base64_decode($response->json('image.data'), true))->not->toBeFalse();
});

test('fake post data uses bundled cover when remote api is unavailable', function () {
    $user = User::factory()->create();

    Http::fake(fn () => Http::response([], 500));

    $response = $this->actingAs($user)->getJson(route('posts.fake.data'));

    $response->assertSuccessful()
        ->assertJsonStructure([
            'title',
            'content',
            'image' => ['data', 'mime', 'filename'],
        ]);

    expect($response->json('image.mime'))->toBe('image/jpeg')
        ->and(strlen(base64_decode($response->json('image.data'), true)))->toBeGreaterThan(1000);
});

test('bundled fallback picks different covers across requests', function () {
    $user = User::factory()->create();

    Http::fake(fn () => Http::response([], 500));

    $first = $this->actingAs($user)->getJson(route('posts.fake.data'))->json('image.data');
    $second = $this->actingAs($user)->getJson(route('posts.fake.data'))->json('image.data');

    expect($first)->not->toBe($second);
})->repeat(3);
