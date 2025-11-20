<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Paiement extends Model
{
    use HasFactory;

    protected $fillable = [
        'ref_paiement',
        'contribuable_id',
        'declaration_id',
        'montant',
        'date_paiement',
        'mode_paiement',
        'statut',
        'banque_payeur',
        'rib_payeur',
        'reference_virement',
        'preuve_url',
    ];

    public function declaration()
    {
        return $this->belongsTo(Declaration::class);
    }

    public function contribuable()
    {
        return $this->belongsTo(Contribuable::class);
    }

    public function association()
    {
        return $this->hasOne(DeclarationPaiement::class);
    }
}
