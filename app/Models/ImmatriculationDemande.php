<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class ImmatriculationDemande extends Model
{
    use HasFactory;

    protected $fillable = [
        'nom_ou_raison_sociale',
        'type_contribuable',
        'regime_fiscal',
        'email',
        'telephone',
        'adresse',
        'fokontany',
        'mot_de_passe',
        'statut',
        'nif_attribue',
    ];
}
