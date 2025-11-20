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
                ];
            }),
            'qr_code_token' => $this->qr_code_token,
            'statut' => $this->statut,
            'date_delivrance' => $this->date_delivrance,
            'date_expiration' => $this->date_expiration,
            'mention' => $this->mention,
            'created_at' => $this->created_at,
        ];
    }
}
