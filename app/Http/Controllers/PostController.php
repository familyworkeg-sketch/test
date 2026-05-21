<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePostRequest;
use App\Http\Requests\UpdatePostRequest;
use App\Http\Resources\PostResource;
use App\Models\Post;
use App\Services\PostCoverImageService;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PostController extends Controller
{
    use AuthorizesRequests;

    public function __construct(
        private PostCoverImageService $coverImages,
    ) {}

    public function index(Request $request)
    {
        $perPage = min($request->integer('per_page', 20), 100);

        $sort = $request->input('sort', 'created_at');
        $direction = $request->input('direction', 'desc');

        $allowedSorts = ['title', 'created_at'];

        if (! in_array($sort, $allowedSorts, true)) {
            $sort = 'created_at';
        }

        if (! in_array($direction, ['asc', 'desc'], true)) {
            $direction = 'desc';
        }

        $posts = Post::query()
            ->select(['id', 'user_id', 'title', 'content', 'created_at'])
            ->with(['user:id,name', 'media'])
            ->when($request->input('search'), function ($query, string $search) {
                if (strlen($search) >= 3) {
                    $query->whereFullText(['title', 'content'], $search);

                    return;
                }

                $query->where(function ($query) use ($search) {
                    $query->where('title', 'like', "{$search}%")
                        ->orWhere('content', 'like', "{$search}%");
                });
            })
            ->when(
                $sort === 'created_at',
                fn ($query) => $query->orderBy('created_at', $direction)->orderBy('id', $direction),
                fn ($query) => $query->orderBy($sort, $direction),
            )
            ->simplePaginate($perPage)
            ->withQueryString();

        $posts->getCollection()->transform(
            fn (Post $post) => [
                'id' => $post->id,
                'title' => $post->title,
                'content' => $post->content,
                'created_at' => $post->created_at,
                'user' => $post->user ? [
                    'id' => $post->user->id,
                    'name' => $post->user->name,
                ] : null,
                'cover_thumb_url' => $post->getFirstMediaUrl('cover', 'thumb') ?: null,
                'can' => [
                    'update' => $request->user()?->can('update', $post) ?? false,
                    'delete' => $request->user()?->can('delete', $post) ?? false,
                ],
            ],
        );

        return inertia('posts/index', [
            'posts' => $posts,
            'filters' => [
                'search' => $request->input('search'),
                'sort' => $sort,
                'direction' => $direction,
                'per_page' => $perPage,
                'page' => $request->input('page', 1),
            ],
            'can' => [
                'create' => $request->user()?->can('create', Post::class) ?? false,
            ],
        ]);
    }

    public function create()
    {
        return inertia('posts/create');
    }

    public function store(StorePostRequest $request)
    {
        $this->authorize('create', Post::class);

        $post = $request->user()->posts()->create($request->safe()->only(['title', 'content']));

        if ($request->hasFile('cover')) {
            $this->coverImages->attach($post, $request->file('cover'));
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Post created.',
        ]);

        return to_route('posts.index');
    }

    public function show(Post $post)
    {
        return inertia('posts/show', [
            'post' => PostResource::make($post->load(['user', 'media']))->resolve(),
            'can' => [
                'update' => auth()->user()?->can('update', $post) ?? false,
                'delete' => auth()->user()?->can('delete', $post) ?? false,
            ],
        ]);
    }

    public function edit(Post $post)
    {
        $this->authorize('update', $post);

        return inertia('posts/edit', [
            'post' => PostResource::make($post->load(['user', 'media']))->resolve(),
        ]);
    }

    public function update(UpdatePostRequest $request, Post $post)
    {
        $this->authorize('update', $post);

        $post->update($request->safe()->only(['title', 'content']));

        if ($request->boolean('remove_cover')) {
            $this->coverImages->remove($post);
        } elseif ($request->hasFile('cover')) {
            $this->coverImages->attach($post, $request->file('cover'));
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Post updated.',
        ]);

        return to_route('posts.index');
    }

    public function destroy(Post $post)
    {
        $this->authorize('delete', $post);

        $this->coverImages->remove($post);
        $post->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Post deleted.',
        ]);

        return back();
    }
}
