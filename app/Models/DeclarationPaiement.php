<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class DeclarationPaiement extends Model
{
    use HasFactory;

    protected $table = 'declaration_paiement';

    protected $fillable = [
        'declaration_id',
        'paiement_id',
        'montant_associe',
    ];

    public function declaration()
    {
        return $this->belongsTo(Declaration::class);
    }

    public function paiement()
    {
        return $this->belongsTo(Paiement::class);
    }
}
