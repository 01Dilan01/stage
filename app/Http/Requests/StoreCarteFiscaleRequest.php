<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreCarteFiscaleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'contribuable_id' => ['required','integer','exists:contribuables,id'],
            'date_delivrance' => ['nullable','date'],
            'date_expiration' => ['nullable','date','after_or_equal:date_delivrance'],
            'statut' => ['nullable','in:active,historique'],
            'mention' => ['nullable','string','max:255'],
            'qr_code_token' => ['nullable','string','max:255'],
        ];
    }
}
