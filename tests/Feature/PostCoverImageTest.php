<?php

use App\Models\Post;
use App\Models\User;
use App\Services\PostCoverImageService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

test('authenticated users can create a post with an avif cover image', function () {
    Storage::fake('public');

    $user = User::factory()->create();

    $response = $this->actingAs($user)->post(route('posts.store'), [
        'title' => 'Fast cover post',
        'content' => 'Post body with an optimized cover image.',
        'cover' => UploadedFile::fake()->image('cover.jpg', 1600, 900),
    ]);

    $post = Post::query()->where('title', 'Fast cover post')->first();

    expect($post)->not->toBeNull();

    $response->assertRedirect(route('posts.index'));

    $media = $post->getFirstMedia('cover');

    expect($media)->not->toBeNull()
        ->and($media->mime_type)->toBe('image/avif')
        ->and($media->getPath())->toBeFile();

    Storage::disk('public')->assertExists($media->getPathRelativeToRoot());
});

test('post cover image service converts uploads to avif', function () {
    Storage::fake('public');

    $user = User::factory()->create();
    $post = Post::factory()->for($user)->create();

    $service = app(PostCoverImageService::class);

    expect($service->supportsAvif())->toBeTrue();

    $service->attach(
        $post,
        UploadedFile::fake()->image('hero.png', 1200, 675),
    );

    $media = $post->fresh()->getFirstMedia('cover');

    expect($media)->not->toBeNull()
        ->and($media->mime_type)->toBe('image/avif');
});

test('show page receives a flat post object for inertia', function () {
    $post = Post::factory()->create();

    $this->get(route('posts.show', $post))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('posts/show')
            ->where('post.id', $post->id)
            ->missing('post.data'));
});

test('users can remove a post cover on update', function () {
    Storage::fake('public');

    $user = User::factory()->create();
    $post = Post::factory()->for($user)->create();

    app(PostCoverImageService::class)->attach(
        $post,
        UploadedFile::fake()->image('cover.jpg', 800, 450),
    );

    expect($post->getFirstMedia('cover'))->not->toBeNull();

    $response = $this->actingAs($user)->put(route('posts.update', $post), [
        'title' => $post->title,
        'content' => $post->content,
        'remove_cover' => true,
    ]);

    $response->assertRedirect(route('posts.index'));

    expect($post->fresh()->getFirstMedia('cover'))->toBeNull();
});
