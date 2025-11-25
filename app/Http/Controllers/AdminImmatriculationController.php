<?php

namespace App\Http\Controllers;

use App\Models\ImmatriculationDemande;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class AdminImmatriculationController extends Controller
{
    public function index()
    {
        try {
            $demandes = ImmatriculationDemande::with('contribuable')
                ->orderBy('created_at', 'desc')
                ->paginate(10)
                ->withQueryString();

            return Inertia::render('admin/immatriculations', [
                'demandes' => $demandes,
                'filters' => request()->only(['search'])
            ]);
        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération des demandes d\'immatriculation', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return back()->with('error', 'Une erreur est survenue lors de la récupération des demandes.');
        }
    }

    public function approve(Request $request, ImmatriculationDemande $demande)
    {
        // Réutilise la logique d'approbation déjà définie dans ClientAuthController
        return app(ClientAuthController::class)->approve($demande);
    }

    public function reject(Request $request, ImmatriculationDemande $demande)
    {
        // Réutilise la logique d'approbation déjà définie dans ClientAuthController
        return app(ClientAuthController::class)->reject($request, $demande);
    }
}
