<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $perPage = min($request->integer('per_page', 20), 100);

        $sort = $request->input('sort', 'created_at');
        $direction = $request->input('direction', 'desc');

        $allowedSorts = ['name', 'email', 'created_at'];

        if (! in_array($sort, $allowedSorts, true)) {
            $sort = 'created_at';
        }

        if (! in_array($direction, ['asc', 'desc'], true)) {
            $direction = 'desc';
        }

        $users = User::query()
            ->select(['id', 'name', 'email', 'created_at'])
            ->when($request->input('search'), function ($query, string $search) {
                if (strlen($search) >= 3) {
                    $query->whereFullText(['name', 'email'], $search);

                    return;
                }

                $query->where(function ($query) use ($search) {
                    $query->where('name', 'like', "{$search}%")
                        ->orWhere('email', 'like', "{$search}%");
                });
            })
            ->when(
                $sort === 'created_at',
                fn ($query) => $query->orderBy('created_at', $direction)->orderBy('id', $direction),
                fn ($query) => $query->orderBy($sort, $direction),
            )
            ->simplePaginate($perPage)
            ->withQueryString();

        return inertia('User/Index', [
            'users' => $users,
            'filters' => [
                'search' => $request->input('search'),
                'sort' => $sort,
                'direction' => $direction,
                'per_page' => $perPage,
                'page' => $request->input('page', 1),
            ],
        ]);
    }

    public function store(StoreUserRequest $request)
    {
        User::create($request->validated());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'User created.',
        ]);

        return back();
    }

    public function update(UpdateUserRequest $request, User $user)
    {
        $data = $request->safe()->only(['name', 'email']);

        if ($request->filled('password')) {
            $data['password'] = $request->validated('password');
        }

        $user->update($data);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'User updated.',
        ]);

        return back();
    }

    public function destroy(User $user)
    {
        if ($user->is(auth()->user())) {
            return back()->withErrors([
                'user' => 'You cannot delete your own account from here.',
            ]);
        }

        $user->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'User deleted.',
        ]);

        return back();
    }
}
