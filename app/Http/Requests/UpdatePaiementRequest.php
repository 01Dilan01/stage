<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePaiementRequest extends FormRequest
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
        $id = $this->route('paiement');
        return [
            'contribuable_id' => ['sometimes','exists:contribuables,id'],
            'montant' => ['sometimes','numeric','min:0.01'],
            'date_paiement' => ['sometimes','date'],
            'mode_paiement' => ['sometimes','in:virement,simulateur'],
            'statut' => ['sometimes','in:en_attente,valide'],
            'banque_payeur' => ['nullable','string','max:255'],
            'rib_payeur' => ['nullable','string','max:64'],
            'reference_virement' => [
                'nullable','string','max:100',
                Rule::unique('paiements','reference_virement')->ignore($id)
            ],
            'preuve_url' => ['nullable','string','max:255'],
        ];
    }
}
