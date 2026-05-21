<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StorePostRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:300'],
            'content' => ['required', 'string', 'max:1000'],
            'cover' => ['nullable', 'image', 'mimes:jpeg,jpg,png,webp,gif', 'max:10240'],
        ];
    }
}
