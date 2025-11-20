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

    public function contribuable()
    {
        return $this->belongsTo(Contribuable::class);
    }
}
