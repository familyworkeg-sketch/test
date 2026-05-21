<?php

use App\Http\Controllers\GetFakePostData;
use App\Http\Controllers\PostController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::redirect('/', 'dashboard')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
    Route::get('posts/fake', GetFakePostData::class)->name('posts.fake.data');
    Route::resource('posts', PostController::class);
    Route::resource('users', UserController::class);
});

Route::get('posts/{post}', [PostController::class, 'show'])->name('posts.show');

Route::get('test', function () {
    return inertia('test');
})->name('test');
require __DIR__.'/settings.php';
