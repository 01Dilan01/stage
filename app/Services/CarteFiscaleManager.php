<?php

namespace App\Services;

use App\Models\CarteFiscale;
use App\Models\Contribuable;
use Carbon\Carbon;
use Illuminate\Support\Str;

class CarteFiscaleManager
{
    /**
     * Issue a new fiscal card for the given taxpayer.
     */
    public function issue(Contribuable $contribuable, ?string $periodeImposition = null): CarteFiscale
    {
        CarteFiscale::where('contribuable_id', $contribuable->id)
            ->where('statut', 'active')
            ->update(['statut' => 'expiree']);

        $dateDelivrance = $periodeImposition ? Carbon::parse($periodeImposition) : now();
        $dateExpiration = $this->computeExpirationDate($periodeImposition, $dateDelivrance);
        $annee = $dateDelivrance->year;

        return CarteFiscale::create([
            'num_carte' => ReferenceGenerator::carteFiscale($contribuable->nif, (string) $annee),
            'contribuable_id' => $contribuable->id,
            'qr_code_token' => Str::random(32),
            'statut' => 'active',
            'date_delivrance' => $dateDelivrance->toDateString(),
            'date_expiration' => $dateExpiration,
            'mention' => 'ASSUJETI À LA TVA',
        ]);
    }

    private function computeExpirationDate(?string $periodeImposition, Carbon $fallback): string
    {
        if ($periodeImposition) {
            try {
                $periode = Carbon::createFromFormat('Y-m', $periodeImposition)->startOfMonth();
                return $periode->copy()->addMonth()->endOfMonth()->toDateString();
            } catch (\Throwable $e) {
                // ignore and use fallback
            }
        }

        return $fallback->copy()->addMonth()->endOfMonth()->toDateString();
    }
}
