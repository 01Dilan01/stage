<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Contribuable extends Model
{
    use HasFactory;

    protected $fillable = [
        'nif',
        'nom_ou_raison_sociale',
        'type_contribuable',
        'regime_fiscal',
        'date_creation',
        'capital_ariary',
        'rib',
        'banque_nom',
        'adresse',
        'fokontany',
        'email',
        'telephone',
    ];

    public function users()
    {
        return $this->hasMany(User::class);
    }

    public function declarations()
    {
        return $this->hasMany(Declaration::class);
    }

    public function paiements()
    {
        return $this->hasMany(Paiement::class);
    }

    public function cartesFiscales()
    {
        return $this->hasMany(CarteFiscale::class);
    }
}
