<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ImmatriculationDemande;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;

class ImmatriculationDemandeController extends Controller
{
    /**
     * Affiche la liste des demandes d'immatriculation
     */
    public function index()
    {
        try {
            $this->authorize('viewAny', ImmatriculationDemande::class);
            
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
}
