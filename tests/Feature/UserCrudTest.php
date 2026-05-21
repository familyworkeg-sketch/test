<?php

use App\Models\User;

test('authenticated users can create a user', function () {
    $actor = User::factory()->create();

    $response = $this->actingAs($actor)->post(route('users.store'), [
        'name' => 'New User',
        'email' => 'new-user@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $response->assertRedirect();

    $this->assertDatabaseHas('users', [
        'email' => 'new-user@example.com',
    ]);
});

test('authenticated users can update a user', function () {
    $actor = User::factory()->create();
    $target = User::factory()->create(['name' => 'Old Name']);

    $response = $this->actingAs($actor)->put(route('users.update', $target), [
        'name' => 'Updated Name',
        'email' => $target->email,
    ]);

    $response->assertRedirect();

    expect($target->fresh()->name)->toBe('Updated Name');
});

test('authenticated users can delete another user', function () {
    $actor = User::factory()->create();
    $target = User::factory()->create();

    $response = $this->actingAs($actor)->delete(route('users.destroy', $target));

    $response->assertRedirect();

    $this->assertDatabaseMissing('users', [
        'id' => $target->id,
    ]);
});

test('users cannot delete their own account from the users table', function () {
    $actor = User::factory()->create();

    $response = $this->actingAs($actor)->delete(route('users.destroy', $actor));

    $response->assertRedirect();
    $response->assertSessionHasErrors('user');

    $this->assertDatabaseHas('users', [
        'id' => $actor->id,
    ]);
});
