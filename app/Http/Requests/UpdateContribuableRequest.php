<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateContribuableRequest extends FormRequest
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
        $id = $this->route('contribuable');
        return [
            'nif' => [
                'sometimes','string','max:20',
                Rule::unique('contribuables','nif')->ignore($id),
                'regex:/^(19|20)\d{9}$/'
            ],
            'nom_ou_raison_sociale' => ['sometimes','string','max:255'],
            'type_contribuable' => ['sometimes','in:personne_physique,personne_morale'],
            'regime_fiscal' => ['nullable','string','max:255'],
            'date_creation' => ['nullable','date'],
            'capital_ariary' => ['nullable','numeric','min:0'],
            'rib' => ['nullable','string','max:64'],
            'banque_nom' => ['nullable','string','max:255'],
            'adresse' => ['nullable','string','max:255'],
            'fokontany' => ['nullable','string','max:255'],
            'email' => [
                'sometimes','email','max:255',
                Rule::unique('contribuables','email')->ignore($id)
            ],
            'telephone' => ['nullable','string','max:30'],
        ];
    }
}
