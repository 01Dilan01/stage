<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateDeclarationRequest extends FormRequest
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
            'contribuable_id' => ['sometimes','exists:contribuables,id'],
            'nature_impot' => ['sometimes','in:TVA,IR,IS,IRSA'],
            'periode_imposition' => ['sometimes','regex:/^\d{4}-(0[1-9]|1[0-2])$/'],
            'chiffre_affaires_ht' => ['sometimes','numeric','min:0'],
            'tva_collectee' => ['sometimes','numeric','min:0'],
            'tva_deductible' => ['sometimes','numeric','min:0'],
            'montant_total' => ['sometimes','numeric','min:0'],
            'amende' => ['sometimes','numeric','min:0'],
            'penalite' => ['sometimes','numeric','min:0'],
            'date_declaration' => ['sometimes','date'],
            'statut' => ['sometimes','in:brouillon,en_attente,validee,rejetee'],
            'date_validation' => ['nullable','date'],
        ];
    }
}
