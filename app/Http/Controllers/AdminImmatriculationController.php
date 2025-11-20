<?php

namespace App\Http\Controllers;

use App\Models\ImmatriculationDemande;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminImmatriculationController extends Controller
{
    public function index()
    {
        $demandes = ImmatriculationDemande::orderByDesc('created_at')->get();

        return Inertia::render('admin/immatriculations', [
            'demandes' => $demandes,
        ]);
    }

    public function approve(Request $request, ImmatriculationDemande $demande)
    {
        // Réutilise la logique d'approbation déjà définie dans ClientAuthController
        return app(ClientAuthController::class)->approve($request, $demande);
    }
}
