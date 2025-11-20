<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateCarteFiscaleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'date_delivrance' => ['sometimes','date'],
            'date_expiration' => ['nullable','date','after_or_equal:date_delivrance'],
            'statut' => ['sometimes','in:active,historique'],
            'mention' => ['nullable','string','max:255'],
        ];
    }
}
