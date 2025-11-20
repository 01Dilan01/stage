<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Paiement;
use App\Models\Declaration;
use App\Http\Requests\StorePaiementRequest;
use App\Http\Requests\UpdatePaiementRequest;
use App\Http\Resources\PaiementResource;
use App\Services\ReferenceGenerator;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\App;

class PaiementController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $this->authorize('viewAny', Paiement::class);
        $q = request('q');
        $perPage = (int) (request('per_page', 10));
        $query = Paiement::with([
            'contribuable:id,nom_ou_raison_sociale,nif',
            'declaration:id,periode_imposition,montant_total',
        ]);

        if ($q) {
            $query->where(function($sub) use ($q) {
                $sub->where('ref_paiement', 'like', "%$q%")
                    ->orWhere('reference_virement', 'like', "%$q%")
                    ->orWhere('statut', 'like', "%$q%");
            });
        }

        if ($declarationId = request('declaration_id')) {
            $query->where('declaration_id', $declarationId);
        }

        $cid = request('contribuable_id');
        if ($cid) {
            $query->where('contribuable_id', $cid);
        } else {
            $user = auth()->user();
            if ($user && $user->contribuable_id) {
                $query->where('contribuable_id', $user->contribuable_id);
            }
        }

        $items = $query->orderByDesc('id')->paginate($perPage);
        return PaiementResource::collection($items);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StorePaiementRequest $request)
    {
        $this->authorize('create', Paiement::class);
        $data = $request->validated();

        // Toujours rattacher le paiement au contribuable de l'utilisateur connecté
        $user = $request->user();
        if ($user && $user->contribuable_id) {
            $data['contribuable_id'] = $user->contribuable_id;

            // Pré-remplir les infos bancaires du payeur à partir du profil contribuable si non fournies
            if (method_exists($user, 'contribuable')) {
                $contribuable = $user->contribuable;
                if ($contribuable) {
                    $data['banque_payeur'] = $data['banque_payeur'] ?? $contribuable->banque_nom;
                    $data['rib_payeur'] = $data['rib_payeur'] ?? $contribuable->rib;
                }
            }
        }

        if (!isset($data['declaration_id'])) {
            return response()->json([
                'message' => 'La déclaration à payer est obligatoire.'
            ], 422);
        }

        $declaration = Declaration::find($data['declaration_id']);

        if (!$declaration) {
            return response()->json([
                'message' => 'Déclaration introuvable.'
            ], 404);
        }

        if ($user && $declaration->contribuable_id !== $user->contribuable_id) {
            return response()->json([
                'message' => 'Vous ne pouvez payer qu’une déclaration qui vous appartient.'
            ], 403);
        }

        if ($declaration->statut !== 'validee') {
            return response()->json([
                'message' => 'Seules les déclarations validées peuvent être payées.'
            ], 422);
        }

        // Vérifier si un paiement existe déjà pour cette déclaration
        $existingPayment = Paiement::where('declaration_id', $data['declaration_id'])
            ->where('contribuable_id', $data['contribuable_id'])
            ->where('statut', '!=', 'rejete')
            ->first();
        
        if ($existingPayment) {
            return response()->json([
                'message' => 'Un paiement a déjà été effectué pour cette déclaration.',
                'paiement' => $existingPayment
            ], 422);
        }

        // Valeurs par défaut pour la date et le mode de paiement
        $data['date_paiement'] = $data['date_paiement'] ?? now()->toDateString();
        $data['mode_paiement'] = $data['mode_paiement'] ?? 'virement';

        // Generate PAY-YYYYMMDD-####
        $ymd = str_replace('-', '', $data['date_paiement']);
        $seq = Paiement::where('ref_paiement', 'like', "PAY-$ymd-%")->count() + 1;
        $data['ref_paiement'] = ReferenceGenerator::payment($ymd, $seq);
        
        // Statut initial : en attente de validation par l'administration
        $data['statut'] = 'en_attente';

        $paiement = Paiement::create($data);
        return new PaiementResource($paiement->load(['contribuable','declaration']));
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $paiement = Paiement::with(['contribuable','declaration'])->findOrFail($id);
        $this->authorize('view', $paiement);
        return new PaiementResource($paiement);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdatePaiementRequest $request, string $id)
    {
        $paiement = Paiement::findOrFail($id);
        $this->authorize('update', $paiement);
        $data = $request->validated();

        $paiement->update($data);
        return new PaiementResource($paiement->fresh(['contribuable','declaration']));
    }

    /**
     * Valider un paiement (côté client après confirmation)
     */
    public function valider(string $id)
    {
        $paiement = Paiement::findOrFail($id);
        $this->authorize('update', $paiement);

        // Vérifier que le paiement appartient bien au contribuable connecté
        $user = request()->user();
        if ($user && $user->contribuable_id !== $paiement->contribuable_id) {
            return response()->json(['error' => 'Non autorisé'], 403);
        }

        $paiement->update(['statut' => 'valide']);
        return new PaiementResource($paiement);
    }

    /**
     * Remove the specified resource from storage.
     */
    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $paiement = Paiement::findOrFail($id);
        $this->authorize('delete', $paiement);
        $paiement->delete();
        return response()->noContent();
    }

    /**
     * Suppression en environnement de développement (sans vérification de rôle)
     */
    public function devDestroy(string $id)
    {
        if (!App::environment(['local', 'development'])) {
            abort(403, 'Cette action n\'est autorisée qu\'en environnement de développement.');
        }

        $paiement = Paiement::findOrFail($id);
        $paiement->delete();
        return response()->noContent();
    }

    /**
     * Generate PDF receipt (ordre de virement)
     */
    public function receipt(string $id)
    {
        $paiement = Paiement::with('contribuable')->findOrFail($id);
        $this->authorize('view', $paiement);

        $pdf = Pdf::loadView('paiements.receipt', [
            'paiement' => $paiement,
            'contribuable' => $paiement->contribuable,
            'generated_at' => now(),
        ])->setPaper('a4');

        $filename = 'recu-'.$paiement->ref_paiement.'.pdf';
        return $pdf->download($filename);
    }
}
