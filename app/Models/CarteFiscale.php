<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class CarteFiscale extends Model
{
    use HasFactory;

    protected $table = 'cartes_fiscales';

    protected $fillable = [
        'num_carte',
        'contribuable_id',
        'qr_code_token',
        'statut',
        'date_delivrance',
        'date_expiration',
        'mention',
    ];

    protected $appends = ['full_card_data'];

    protected function getFullCardDataAttribute()
    {
        $contribuable = $this->contribuable;
        
        return [
            'type_contribuable' => $contribuable->type_contribuable ?? null,
            'regime_fiscal' => $contribuable->regime_fiscal ?? null,
            'date_creation' => $contribuable->date_creation ?? null,
            'date_debut_activite' => $contribuable->date_debut_activite ?? null,
            'adresse_professionnelle' => $contribuable->adresse_professionnelle ?? null,
            'nature_activite' => $contribuable->nature_activite ?? null,
        ];
    }

    public function contribuable()
    {
        return $this->belongsTo(Contribuable::class);
    }
}
