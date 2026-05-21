<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdatePostRequest extends FormRequest
{
    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:300'],
            'content' => ['required', 'string', 'max:1000'],
            'cover' => ['nullable', 'image', 'mimes:jpeg,jpg,png,webp,gif', 'max:10240'],
            'remove_cover' => ['sometimes', 'boolean'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'remove_cover' => $this->boolean('remove_cover'),
        ]);
    }
}
