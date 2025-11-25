<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\PaiementResource;
use App\Models\Paiement;
use App\Services\CarteFiscaleManager;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminPaiementController extends Controller
{
    public function __construct(private readonly CarteFiscaleManager $carteManager)
    {
    }

    public function index()
    {
        $paiements = Paiement::with(['contribuable', 'declaration'])
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return Inertia::render('admin/paiements', [
            'paiements' => $paiements
        ]);
    }

    public function indexEnAttente()
    {
        $this->authorize('viewPending', Paiement::class);

        $paiements = Paiement::with(['contribuable', 'declaration'])
            ->where('statut', 'en_attente')
            ->orderByDesc('created_at')
            ->get();

        return PaiementResource::collection($paiements);
    }

    public function indexHistorique()
    {
        $this->authorize('viewPending', Paiement::class);

        $paiements = Paiement::with(['contribuable', 'declaration'])
            ->whereIn('statut', ['valide', 'rejete'])
            ->orderByDesc('updated_at')
            ->get();

        return PaiementResource::collection($paiements);
    }

    public function updateStatus(Request $request, int $id)
    {
        $paiement = Paiement::with(['contribuable', 'declaration'])->findOrFail($id);
        // $this->authorize('update', $paiement);

        $validated = $request->validate([
            'statut' => ['required', 'in:valide,rejete'],
        ]);

        $paiement->statut = $validated['statut'];
        $paiement->save();

        if ($paiement->statut === 'valide' && $paiement->contribuable) {
            $this->carteManager->issue($paiement->contribuable, $paiement->declaration?->periode_imposition);
        }

        if ($request->header('X-Inertia')) {
            return redirect()->back()->with('status', 'Paiement mis à jour.');
        }

        return new PaiementResource($paiement);
    }

    public function telechargerRecu(Paiement $paiement)
    {
        $paiement->load(['contribuable', 'declaration']);
        
        $pdf = PDF::loadView('pdf.recu-paiement', [
            'paiement' => $paiement,
            'contribuable' => $paiement->contribuable,
            'declaration' => $paiement->declaration
        ]);

        $filename = 'recu-paiement-' . $paiement->ref_paiement . '.pdf';
        return $pdf->download($filename);
    }
}
