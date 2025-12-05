<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class ImmatriculationDemande extends Model
{
    use HasFactory;

    protected $fillable = [
        // Informations de base
        'user_id',
        'nom_ou_raison_sociale',
        'type_contribuable',
        'regime_fiscal',
        'statut_tva',
        'date_creation',
        'date_debut_activite',

        // Coordonnées
        'email',
        'telephone',
        'telephone_secondaire',
        'site_web',
        'adresse',
        'fokontany',
        'adresse_professionnelle',
        'adresse_residence',
        'lieu_exploitation',

        // Informations spécifiques personne physique
        'sexe',
        'date_naissance',
        'lieu_naissance',
        'nationalite',
        'cin_passeport',
        'date_delivrance_cin',
        'lieu_delivrance_cin',
        'nature_activite',

        // Informations personne morale
        'sigle',
        'forme_juridique',
        'num_rcs',
        'date_rcs',
        'num_stat',
        'objet_social',
        'capital_ariary',
        'adresse_siege_social',
        'adresse_etablissements_secondaires',

        // Représentant légal
        'nom_representant',
        'date_naissance_representant',
        'lieu_naissance_representant',
        'fonction_representant',
        'cin_representant',
        'adresse_representant',
        'telephone_representant',
        'email_representant',

        // Gestion de la demande
        'mot_de_passe',
        'statut',
        'nif_attribue',
        'raison_rejet',
        'traite_par',
        'traite_le',
        'contribuable_id',
    ];

    // Ajoutez également les casts pour les dates
    protected $dates = [
        'date_creation',
        'date_debut_activite',
        'date_naissance',
        'date_delivrance_cin',
        'date_rcs',
        'date_naissance_representant',
        'traite_le',
        'created_at',
        'updated_at',
    ];

    protected $hidden = [
        'mot_de_passe',
    ];

    /**
     * Enregistre les politiques du modèle.
     */
    public static function boot()
    {
        parent::boot();

        static::saving(function ($model) {
            // Logique supplémentaire si nécessaire lors de la sauvegarde
        });
    }

    /**
     * Récupère le contribuable associé à cette demande (si approuvée)
     */
    public function contribuable()
    {
        return $this->hasOne(Contribuable::class, 'email', 'email');
    }

    /**
     * Vérifie si la demande est en attente
     */
    public function isPending()
    {
        return $this->statut === 'en_attente';
    }

    /**
     * Vérifie si la demande est approuvée
     */
    public function isApproved()
    {
        return $this->statut === 'approuvee';
    }

    /**
     * Vérifie si la demande est rejetée
     */
    public function isRejected()
    {
        return $this->statut === 'rejetee';
    }
}
