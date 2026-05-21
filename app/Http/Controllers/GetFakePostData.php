<?php

namespace App\Http\Controllers;

use App\Support\FakeAnimeCoverImage;
use App\Support\FakePostSample;

class GetFakePostData extends Controller
{
    public function __invoke(FakeAnimeCoverImage $animeCoverImage, FakePostSample $postSample)
    {
        return response()->json([
            'title' => $postSample->title(),
            'content' => $postSample->content(),
            'image' => $animeCoverImage->fetch(),
        ]);
    }
}
