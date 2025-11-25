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
        'raison_rejet',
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
