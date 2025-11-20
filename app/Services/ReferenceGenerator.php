<?php
namespace App\Services;

use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;

class ReferenceGenerator
{
    /**
     * Generate declaration reference: DECL-YYYYMM-####
     */
    public static function declaration(string $yearMonth, callable $counter = null): string
    {
        // Default counter: count declarations of this YYYYMM and +1
        $next = $counter ? $counter() : 1;
        return sprintf('DECL-%s-%04d', $yearMonth, $next);
    }

    /**
     * Generate payment reference: PAY-YYYYMMDD-#### (reserved for later)
     */
    public static function payment(string $ymd, int $seq): string
    {
        return sprintf('PAY-%s-%04d', $ymd, $seq);
    }

    /**
     * Generate fiscal card number: CF-<NIF>-<year> (reserved for later)
     */
    public static function carteFiscale(string $nif, string $year): string
    {
        $base = sprintf('CF-%s-%s', $nif, $year);
        $candidate = $base;
        $suffix = 1;

        while (DB::table('cartes_fiscales')->where('num_carte', $candidate)->exists()) {
            $candidate = sprintf('%s-%02d', $base, $suffix);
            $suffix++;
        }

        return $candidate;
    }
}
