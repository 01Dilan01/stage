<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCarteFiscaleRequest;
use App\Http\Requests\UpdateCarteFiscaleRequest;
use App\Http\Resources\CarteFiscaleResource;
use App\Models\CarteFiscale;
use App\Models\Contribuable;
use App\Services\ReferenceGenerator;
use Barryvdh\DomPDF\Facade\Pdf;

class CarteFiscaleController extends Controller
{
    public function index()
    {
        $this->authorize('viewAny', CarteFiscale::class);
        $q = request('q');
        $perPage = (int) (request('per_page', 10));
        $query = CarteFiscale::with('contribuable');
        if ($q) {
            $query->where(function ($sub) use ($q) {
                $sub->where('num_carte', 'like', "%$q%")
                    ->orWhere('statut', 'like', "%$q%")
                    ->orWhereHas('contribuable', function ($qq) use ($q) {
                        $qq->where('nif', 'like', "%$q%")
                            ->orWhere('nom_ou_raison_sociale', 'like', "%$q%");
                    });
            });
        }
        $items = $query->orderByDesc('id')->paginate($perPage);
        return CarteFiscaleResource::collection($items);
    }
    public function history(Contribuable $contribuable)
    {
        $this->authorize('viewAny', CarteFiscale::class);

        $cartes = CarteFiscale::with('contribuable')
            ->where('contribuable_id', $contribuable->id)
            ->orderByDesc('date_delivrance')
            ->get();

        return CarteFiscaleResource::collection($cartes);
    }

    public function store(StoreCarteFiscaleRequest $request)
    {
        $this->authorize('create', CarteFiscale::class);
        $data = $request->validated();
        $contrib = Contribuable::findOrFail($data['contribuable_id']);
        $annee = date('Y');
        $data['num_carte'] = ReferenceGenerator::carteFiscale($contrib->nif, (int) $annee);
        $data['date_delivrance'] = $data['date_delivrance'] ?? date('Y-m-d');
        $data['statut'] = $data['statut'] ?? 'active';
        $carte = CarteFiscale::create($data);
        return new CarteFiscaleResource($carte->load('contribuable'));
    }

    public function show(string $id)
    {
        $carte = CarteFiscale::with('contribuable')->findOrFail($id);
        $this->authorize('view', $carte);
        return new CarteFiscaleResource($carte);
    }

    public function update(UpdateCarteFiscaleRequest $request, string $id)
    {
        $carte = CarteFiscale::findOrFail($id);
        $this->authorize('update', $carte);
        $carte->update($request->validated());
        return new CarteFiscaleResource($carte->load('contribuable'));
    }

    public function destroy(string $id)
    {
        $carte = CarteFiscale::findOrFail($id);
        $this->authorize('delete', $carte);
        $carte->delete();
        return response()->noContent();
    }

    /**
     * Génère le PDF de la carte fiscale active d'un contribuable
     */
    public function generatePdf(Contribuable $contribuable)
    {
        $this->authorize('viewAny', CarteFiscale::class);

        // Récupérer la dernière carte active du contribuable
        $carte = CarteFiscale::with('contribuable')
            ->where('contribuable_id', $contribuable->id)
            ->where('statut', 'active')
            ->orderByDesc('date_delivrance')
            ->firstOrFail();

        $pdf = Pdf::loadView('cartes.fiscale', [
            'carte' => $carte,
            'contribuable' => $carte->contribuable,
            'generated_at' => now(),
        ])->setPaper('a4', 'portrait');

        $filename = 'carte-fiscale-' . $carte->num_carte . '.pdf';
        return $pdf->stream($filename);
    }

    /**
     * Retourne la carte fiscale active du contribuable connecté.
     */
    public function active()
    {
        $user = auth()->user();
        $contribuable = Contribuable::where('email', $user->email)->first();
        if (!$user || !$contribuable) {
            abort(404, 'Aucun contribuable associé.');
        }

        $carte = CarteFiscale::with('contribuable')
            ->where('contribuable_id', $contribuable->id)
            ->where('statut', 'active')
            ->orderByDesc('date_delivrance')
            ->first();

        if (!$carte) {
            abort(404, 'Aucune carte fiscale active trouvée.');
        }

        // $this->authorize('view', $carte);

        return new CarteFiscaleResource($carte);
    }

    /**
     * Génère le PDF de la carte fiscale.
     */
    public function pdf(string $id)
    {
        $carte = CarteFiscale::with('contribuable')->findOrFail($id);
        //$this->authorize('view', $carte);

        $pdf = Pdf::loadView('cartes.fiscale', [
            'carte' => $carte,
            'contribuable' => $carte->contribuable,
            'generated_at' => now(),
        ])->setPaper('a4');

        $filename = 'carte-fiscale-' . $carte->num_carte . '.pdf';
        return $pdf->download($filename);
    }

    /**
     * Génération officielle d'une carte fiscale pour un contribuable (interface admin).
     */
    public function generate(Contribuable $contribuable)
    {
        $this->authorize('create', CarteFiscale::class);

        // Marquer les anciennes cartes comme expirées
        CarteFiscale::where('contribuable_id', $contribuable->id)
            ->where('statut', 'active')
            ->update(['statut' => 'expiree']);

        $annee = (int) date('Y');
        $numCarte = ReferenceGenerator::carteFiscale($contribuable->nif, $annee);

        $carte = CarteFiscale::create([
            'num_carte' => $numCarte,
            'contribuable_id' => $contribuable->id,
            'qr_code_token' => bin2hex(random_bytes(16)),
            'statut' => 'active',
            'date_delivrance' => date('Y-m-d'),
            'mention' => 'ASSUJETI À LA TVA',
        ]);

        return redirect()->route('admin.cartes-fiscales')->with('status', 'Carte fiscale générée.');
    }
}
