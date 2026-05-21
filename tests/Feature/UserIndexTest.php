<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('simple pagination returns ten rows with per page ten', function () {
    $user = User::factory()->create();
    User::factory()->count(24)->create();

    $response = $this->actingAs($user)->get(route('users.index', ['per_page' => 10]));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('User/Index')
            ->has('users.data', 10)
            ->missing('users.total')
            ->missing('users.last_page')
        );

    expect($response->inertiaProps('users.next_page_url'))->not->toBeNull();
});

test('sorting by created at descending works', function () {
    $user = User::factory()->create(['created_at' => now()->subDays(10)]);
    User::factory()->create(['created_at' => now()->subDays(2)]);
    User::factory()->create(['created_at' => now()->subDay()]);
    $newest = User::factory()->create(['created_at' => now()]);

    $response = $this->actingAs($user)->get(route('users.index', [
        'sort' => 'created_at',
        'direction' => 'desc',
        'per_page' => 50,
    ]));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('users.data.0.id', $newest->id)
        );
});

test('sorting by name ascending works', function () {
    $user = User::factory()->create(['name' => 'Zara Admin']);
    $alice = User::factory()->create(['name' => 'Alice Example']);
    $mike = User::factory()->create(['name' => 'Mike Example']);

    $response = $this->actingAs($user)->get(route('users.index', [
        'sort' => 'name',
        'direction' => 'asc',
        'per_page' => 50,
    ]));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('users.data.0.id', $alice->id)
            ->where('users.data.1.id', $mike->id)
        );
});

test('short search uses like fallback and returns matching rows', function () {
    $user = User::factory()->create(['name' => 'Control User']);
    $match = User::factory()->create(['name' => 'Abigail Example']);
    User::factory()->create(['name' => 'Zoe Example']);

    $response = $this->actingAs($user)->get(route('users.index', [
        'search' => 'ab',
        'per_page' => 50,
    ]));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('users.data', 1)
            ->where('users.data.0.id', $match->id)
        );
});

test('search matches email with grouped like conditions', function () {
    $user = User::factory()->create();
    $byEmail = User::factory()->create([
        'name' => 'Someone Else',
        'email' => 'john.doe@example.com',
    ]);

    $response = $this->actingAs($user)->get(route('users.index', [
        'search' => 'jo',
        'per_page' => 50,
    ]));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('users.data', 1)
            ->where('users.data.0.id', $byEmail->id)
        );
});
