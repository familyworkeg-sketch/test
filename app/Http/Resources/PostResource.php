<?php

namespace App\Http\Resources;

use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Post */
class PostResource extends JsonResource
{
    /**
     * Inertia pages expect a flat post object, not `{ data: { ... } }`.
     *
     * @var string|null
     */
    public static $wrap = null;

    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'content' => $this->content,
            'user' => $this->whenLoaded('user'),
            'cover_url' => $this->getFirstMediaUrl('cover') ?: null,
            'cover_thumb_url' => $this->getFirstMediaUrl('cover', 'thumb') ?: null,
        ];
    }
}
