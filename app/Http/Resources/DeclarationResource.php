<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DeclarationResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'ref_declaration' => $this->ref_declaration,
            'contribuable_id' => $this->contribuable_id,
            'nature_impot' => $this->nature_impot,
            'periode_imposition' => $this->periode_imposition,
            'chiffre_affaires_ht' => $this->chiffre_affaires_ht,
            'tva_collectee' => $this->tva_collectee,
            'tva_deductible' => $this->tva_deductible,
            'montant_total' => $this->montant_total,
            'amende' => $this->amende,
            'penalite' => $this->penalite,
            'date_declaration' => $this->date_declaration,
            'statut' => $this->statut,
            'date_validation' => $this->date_validation,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
