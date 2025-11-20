<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreContribuableRequest extends FormRequest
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
            'nif' => ['required','string','max:20','unique:contribuables,nif','regex:/^(19|20)\d{9}$/'],
            'nom_ou_raison_sociale' => ['required','string','max:255'],
            'type_contribuable' => ['required','in:personne_physique,personne_morale'],
            'regime_fiscal' => ['nullable','string','max:255'],
            'date_creation' => ['nullable','date'],
            'capital_ariary' => ['nullable','numeric','min:0'],
            'rib' => ['nullable','string','max:64'],
            'banque_nom' => ['nullable','string','max:255'],
            'adresse' => ['nullable','string','max:255'],
            'fokontany' => ['nullable','string','max:255'],
            'email' => ['required','email','max:255','unique:contribuables,email'],
            'telephone' => ['nullable','string','max:30'],
        ];
    }
}
