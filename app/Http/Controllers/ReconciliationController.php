<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Declaration;
use App\Models\Paiement;
use App\Models\DeclarationPaiement;
use Illuminate\Validation\ValidationException;

class ReconciliationController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $perPage = (int) request('per_page', 10);
        $q = DeclarationPaiement::query()
            ->with(['declaration', 'paiement']);

        if ($cid = request('contribuable_id')) {
            $q->whereHas('declaration', fn($s) => $s->where('contribuable_id', $cid));
        }

        return $q->orderByDesc('id')->paginate($perPage);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'declaration_id' => ['required', 'exists:declarations,id'],
            'paiement_id' => ['required', 'exists:paiements,id'],
            'montant_associe' => ['required', 'numeric', 'min:0.01'],
        ]);

        $declaration = Declaration::findOrFail($data['declaration_id']);
        $paiement = Paiement::findOrFail($data['paiement_id']);

        // Règles de rapprochement
        if ($declaration->contribuable_id !== $paiement->contribuable_id) {
            throw ValidationException::withMessages([
                'paiement_id' => ['Le paiement et la déclaration doivent appartenir au même contribuable.'],
            ]);
        }
        if ($paiement->statut !== 'valide') {
            throw ValidationException::withMessages([
                'paiement_id' => ['Le paiement doit être validé pour être rapproché.'],
            ]);
        }
        if (DeclarationPaiement::where('declaration_id', $declaration->id)->exists()) {
            throw ValidationException::withMessages([
                'declaration_id' => ['Cette déclaration est déjà rapprochée.'],
            ]);
        }
        if (DeclarationPaiement::where('paiement_id', $paiement->id)->exists()) {
            throw ValidationException::withMessages([
                'paiement_id' => ['Ce paiement est déjà rapproché.'],
            ]);
        }
        if ($data['montant_associe'] > $declaration->montant_total) {
            throw ValidationException::withMessages([
                'montant_associe' => ['Le montant associé dépasse le montant de la déclaration.'],
            ]);
        }

        $link = DeclarationPaiement::create($data);
        return response()->json($link->load(['declaration','paiement']), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return DeclarationPaiement::with(['declaration','paiement'])->findOrFail($id);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $link = DeclarationPaiement::findOrFail($id);
        $link->delete();
        return response()->noContent();
    }
}
