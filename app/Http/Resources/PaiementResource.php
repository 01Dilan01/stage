<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PaiementResource extends JsonResource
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
            'ref_paiement' => $this->ref_paiement,
            'contribuable_id' => $this->contribuable_id,
            'declaration_id' => $this->declaration_id,
            'montant' => $this->montant,
            'date_paiement' => $this->date_paiement,
            'mode_paiement' => $this->mode_paiement,
            'statut' => $this->statut,
            'banque_payeur' => $this->banque_payeur,
            'rib_payeur' => $this->rib_payeur,
            'reference_virement' => $this->reference_virement,
            'preuve_url' => $this->preuve_url,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
            'contribuable' => $this->whenLoaded('contribuable', fn () => [
                'id' => $this->contribuable->id,
                'nom_ou_raison_sociale' => $this->contribuable->nom_ou_raison_sociale ?? $this->contribuable->nom_ou_raison_sociale,
                'nif' => $this->contribuable->nif,
            ]),
            'declaration' => $this->whenLoaded('declaration', fn () => [
                'id' => $this->declaration->id,
                'ref_declaration' => $this->declaration->ref_declaration,
                'periode_imposition' => $this->declaration->periode_imposition,
                'montant_total' => $this->declaration->montant_total,
            ]),
        ];
    }
}
