<?php

namespace App\Http\Controllers;

use App\Models\Contribuable;
use Illuminate\Http\Request;
use App\Models\Declaration;
use App\Http\Requests\StoreDeclarationRequest;
use App\Http\Requests\UpdateDeclarationRequest;
use App\Http\Resources\DeclarationResource;
use App\Services\ReferenceGenerator;
use Barryvdh\DomPDF\Facade\Pdf;

class DeclarationController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        // Authorization for listing can be enforced via route/middleware; skipping explicit policy check here
        $user = auth()->user();
        $contribuable = Contribuable::where('email', $user->email)->first();

        $q = request('q');
        $perPage = (int) (request('per_page', 10));
        $query = Declaration::query()->where('contribuable_id', $contribuable->id);

        if ($q) {
            $query->where(function($sub) use ($q) {
                $sub->where('ref_declaration', 'like', "%$q%")
                    ->orWhere('periode_imposition', 'like', "%$q%")
                    ->orWhere('nature_impot', 'like', "%$q%")
                    ->orWhere('statut', 'like', "%$q%");
            });
        }

        // Filtre période exacte (AAAA-MM) si fournie par le SPA
        if ($p = request('periode')) {
            $query->where('periode_imposition', $p);
        }

        // Filtre par statut (peut être une liste séparée par des virgules)
        if ($s = request('statut')) {
            $statuts = array_filter(explode(',', $s));
            if (!empty($statuts)) {
                $query->whereIn('statut', $statuts);
            }
        }

        $cid = request('contribuable_id');
        if ($cid) {
            $query->where('contribuable_id', $cid);
        } else {
            // Par défaut, si un contribuable est associé à l'utilisateur, filtrer dessus
            $user = auth()->user();
            if ($user && $user->contribuable_id) {
                $query->where('contribuable_id', $user->contribuable_id);
            }
        }

        $items = $query->orderByDesc('id')->paginate($perPage);
        return DeclarationResource::collection($items);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreDeclarationRequest $request)
    {
        $data = $request->validated();

        // Toujours lier la déclaration au contribuable de l'utilisateur connecté, si présent
        $user = $request->user();
        if ($user && $user->contribuable_id) {
            $data['contribuable_id'] = $user->contribuable_id;
        }

        if (!empty($data['contribuable_id'])) {
            $alreadyExists = Declaration::where('contribuable_id', $data['contribuable_id'])
                ->where('periode_imposition', $data['periode_imposition'])
                ->exists();

            if ($alreadyExists) {
                return response()->json([
                    'message' => "Une déclaration existe déjà pour la période {$data['periode_imposition']}. Modifiez ou corrigez la déclaration existante depuis l'historique."
                ], 422);
            }
        }

        // Build reference DECL-YYYYMM-#### based on periode_imposition
        $ym = str_replace('-', '', $data['periode_imposition']); // YYYYMM
        $count = Declaration::where('ref_declaration', 'like', "DECL-$ym-%")->count() + 1;
        $data['ref_declaration'] = ReferenceGenerator::declaration($ym, fn() => $count);
        $data['statut'] = $data['statut'] ?? 'en_attente';

        $declaration = Declaration::create($data);
        return new DeclarationResource($declaration);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $declaration = Declaration::findOrFail($id);
        return new DeclarationResource($declaration);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateDeclarationRequest $request, string $id)
    {
        $declaration = Declaration::findOrFail($id);
        $declaration->update($request->validated());
        return new DeclarationResource($declaration);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $declaration = Declaration::findOrFail($id);
        $declaration->delete();
        return response()->noContent();
    }

    /**
     * Validate the specified declaration.
     */
    public function validateDeclaration(Request $request, string $id)
    {
        $declaration = Declaration::findOrFail($id);
        $declaration->update([
            'statut' => 'validee',
            'date_validation' => now()->toDateString(),
        ]);

        if ($request->expectsJson()) {
            return response()->json((new DeclarationResource($declaration))->resolve($request));
        }

        return redirect()->route('admin.declarations');
    }

    /**
     * Submit the specified declaration for validation by DGI.
     */
    public function submitDeclaration(string $id)
    {
        $declaration = Declaration::findOrFail($id);
        // L'ENUM en base n'autorise que brouillon|en_attente|validee|rejetee
        // On considère qu'une "soumission" met simplement la déclaration en attente de validation DGI
        $declaration->update([
            'statut' => 'en_attente',
        ]);
        return response()->json((new DeclarationResource($declaration))->resolve(request()));
    }

    /**
     * Reject the specified declaration.
     */
    public function rejectDeclaration(Request $request, string $id)
    {
        $declaration = Declaration::findOrFail($id);
        $declaration->update([
            'statut' => 'rejetee',
            'date_validation' => null,
        ]);

        if ($request->expectsJson()) {
            return new DeclarationResource($declaration);
        }

        return redirect()->route('admin.declarations');
    }

    /**
     * Generate PDF for a declaration.
     */
    public function pdf(string $id)
    {
        $declaration = Declaration::with('contribuable')->findOrFail($id);

        // Par sécurité, seul un avis validé peut être téléchargé/imprimé
        if ($declaration->statut !== 'validee') {
            abort(403, 'Le PDF n’est disponible que pour les déclarations validées.');
        }

        $pdf = Pdf::loadView('declarations.pdf', [
            'declaration' => $declaration,
            'contribuable' => $declaration->contribuable,
            'generated_at' => now(),
        ])->setPaper('a4');

        $filename = 'declaration-'.$declaration->ref_declaration.'.pdf';
        return $pdf->download($filename);
    }
}
