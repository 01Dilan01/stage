<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Contribuable extends Model
{
    use HasFactory;

    protected $fillable = [
        // Champs existants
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
        
        // Champs communs
        'banque_nom',
        'adresse_professionnelle',
        'adresse_residence',
        'lieu_exploitation',
        'telephone_secondaire',
        'site_web',
        'statut_tva',
        'date_debut_activite',
        
        // Champs personnes physiques
        'sexe',
        'date_naissance',
        'lieu_naissance',
        'nationalite',
        'cin_passeport',
        'date_delivrance_cin',
        'lieu_delivrance_cin',
        'nature_activite',
        
        // Champs personnes morales
        'sigle',
        'forme_juridique',
        'num_rcs',
        'date_rcs',
        'num_stat',
        'objet_social',
        'adresse_siege_social',
        'adresse_etablissements_secondaires',
        
        // Représentant légal
        'nom_representant',
        'prenoms_representant',
        'date_naissance_representant',
        'lieu_naissance_representant',
        'fonction_representant',
        'cin_representant',
        'adresse_representant',
        'telephone_representant',
        'email_representant'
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
