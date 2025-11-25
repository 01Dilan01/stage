<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Contribuable;
use App\Http\Requests\StoreContribuableRequest;
use App\Http\Requests\UpdateContribuableRequest;
use App\Http\Resources\ContribuableResource;

class ContribuableController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $this->authorize('viewAny', Contribuable::class);
        $q = request('q');
        $perPage = (int) (request('per_page', 10));

        $query = Contribuable::query();
        if ($q) {
            $query->where(function($sub) use ($q) {
                $sub->where('nif', 'like', "%$q%")
                    ->orWhere('nom_ou_raison_sociale', 'like', "%$q%")
                    ->orWhere('email', 'like', "%$q%")
                    ->orWhere('telephone', 'like', "%$q%");
            });
        }

        $contribuables = $query->orderByDesc('id')->paginate($perPage);
        return ContribuableResource::collection($contribuables);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreContribuableRequest $request)
    {
        $this->authorize('create', Contribuable::class);
        $data = $request->validated();
        $contribuable = Contribuable::create($data);
        return new ContribuableResource($contribuable);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $contribuable = Contribuable::findOrFail($id);
        $this->authorize('view', $contribuable);
        return new ContribuableResource($contribuable);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateContribuableRequest $request, string $id)
    {
        $contribuable = Contribuable::findOrFail($id);
        //$this->authorize('update', $contribuable);
        $contribuable->update($request->validated());

        // Si c'est une requête API (expectsJson), on renvoie la resource JSON
        if ($request->expectsJson()) {
            return new ContribuableResource($contribuable);
        }

        // Sinon, on revient simplement sur la page précédente pour Inertia
        return redirect()->back();
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $contribuable = Contribuable::findOrFail($id);
        $this->authorize('delete', $contribuable);
        $contribuable->delete();
        return response()->noContent();
    }
}
