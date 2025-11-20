<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreDeclarationRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'contribuable_id' => ['required','exists:contribuables,id'],
            'chiffre_affaires_ht' => ['sometimes','numeric','min:0'],
            'tva_collectee' => ['sometimes','numeric','min:0'],
            'tva_deductible' => ['sometimes','numeric','min:0'],
            'nature_impot' => ['sometimes','in:TVA,IR,IS,IRSA'],
            'periode_imposition' => ['required','regex:/^\d{4}-(0[1-9]|1[0-2])$/'],
            'montant_total' => ['required','numeric','min:0'],
            'amende' => ['sometimes','numeric','min:0'],
            'penalite' => ['sometimes','numeric','min:0'],
            'date_declaration' => ['required','date'],
        ];
    }
}
