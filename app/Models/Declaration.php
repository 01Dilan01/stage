<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Declaration extends Model
{
    use HasFactory;

    protected $fillable = [
        'ref_declaration',
        'contribuable_id',
        'chiffre_affaires_ht',
        'tva_collectee',
        'tva_deductible',
        'nature_impot',
        'periode_imposition',
        'montant_total',
        'amende',
        'penalite',
        'date_declaration',
        'statut',
        'date_validation',
    ];

    public function contribuable()
    {
        return $this->belongsTo(Contribuable::class);
    }

    public function paiementAssociation()
    {
        return $this->hasOne(DeclarationPaiement::class);
    }
}
