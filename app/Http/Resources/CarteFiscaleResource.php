<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CarteFiscaleResource extends JsonResource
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
            'num_carte' => $this->num_carte,
            'contribuable_id' => $this->contribuable_id,
            'contribuable' => $this->whenLoaded('contribuable', function () {
                return [
                    'id' => $this->contribuable->id,
                    'nif' => $this->contribuable->nif,
                    'nom_ou_raison_sociale' => $this->contribuable->nom_ou_raison_sociale,
                    'type_contribuable' => $this->contribuable->type_contribuable,
                    'regime_fiscal' => $this->contribuable->regime_fiscal,
                    'date_creation' => $this->contribuable->date_creation,
                    'date_debut_activite' => $this->contribuable->date_debut_activite,
                    'adresse_professionnelle' => $this->contribuable->adresse_professionnelle,
                    'nature_activite' => $this->contribuable->nature_activite,
                ];
            }),
            'qr_code_token' => $this->qr_code_token,
            'statut' => $this->statut,
            'date_delivrance' => $this->date_delivrance,
            'date_expiration' => $this->date_expiration,
            'mention' => $this->mention,
            'full_card_data' => $this->when(
                $this->relationLoaded('contribuable'),
                function () {
                    return [
                        'type_contribuable' => $this->contribuable->type_contribuable,
                        'regime_fiscal' => $this->contribuable->regime_fiscal,
                        'date_creation' => $this->contribuable->date_creation,
                        'date_debut_activite' => $this->contribuable->date_debut_activite,
                        'adresse_professionnelle' => $this->contribuable->adresse_professionnelle,
                        'nature_activite' => $this->contribuable->nature_activite,
                    ];
                }
            ),
            'created_at' => $this->created_at,
        ];
    }
}
