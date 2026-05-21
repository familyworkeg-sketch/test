<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Post cover image (AVIF)
    |--------------------------------------------------------------------------
    |
    | Cover images are converted to AVIF on upload for fast page loads.
    | Requires the Imagick PHP extension with AVIF support.
    |
    */

    'cover_max_width' => (int) env('POST_COVER_MAX_WIDTH', 1920),

    'cover_avif_quality' => (int) env('POST_COVER_AVIF_QUALITY', 62),

    'cover_thumb_width' => (int) env('POST_COVER_THUMB_WIDTH', 640),

    'cover_thumb_height' => (int) env('POST_COVER_THUMB_HEIGHT', 360),

    'cover_thumb_avif_quality' => (int) env('POST_COVER_THUMB_AVIF_QUALITY', 58),

];
