<?php

namespace App\Http\Controllers;

use App\Support\FakeAnimeCoverImage;

class GetFakePostData extends Controller
{
    public function __invoke(FakeAnimeCoverImage $animeCoverImage)
    {
        return response()->json([
            'title' => fake()->realText(40),
            'content' => fake()->realText(mt_rand(100, 400)),
            'image' => $animeCoverImage->fetch(),
        ]);
    }
}
