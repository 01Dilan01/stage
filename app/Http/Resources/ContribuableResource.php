<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ContribuableResource extends JsonResource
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
            'nif' => $this->nif,
            'nom_ou_raison_sociale' => $this->nom_ou_raison_sociale,
            'type_contribuable' => $this->type_contribuable,
            'regime_fiscal' => $this->regime_fiscal,
            'date_creation' => $this->date_creation,
            'capital_ariary' => $this->capital_ariary,
            'rib' => $this->rib,
            'banque_nom' => $this->banque_nom,
            'adresse' => $this->adresse,
            'fokontany' => $this->fokontany,
            'email' => $this->email,
            'telephone' => $this->telephone,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
