<?php

use App\Models\Post;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('authenticated users can view the posts admin table', function () {
    $user = User::factory()->create();
    Post::factory()->count(3)->for($user)->create();

    $response = $this->actingAs($user)->get(route('posts.index'));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('posts/index')
            ->has('posts.data', 3)
            ->missing('posts.total')
            ->missing('posts.last_page')
        );
});

test('authenticated users can delete their own post from the table', function () {
    $user = User::factory()->create();
    $post = Post::factory()->for($user)->create();

    $response = $this->actingAs($user)->delete(route('posts.destroy', $post));

    $response->assertRedirect();

    $this->assertDatabaseMissing('posts', [
        'id' => $post->id,
    ]);
});
