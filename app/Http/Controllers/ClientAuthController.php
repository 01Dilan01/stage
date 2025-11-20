<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Contribuable;
use App\Models\ImmatriculationDemande;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class ClientAuthController extends Controller
{
    public function register(Request $request)
    {
        $data = $request->validate([
            'nom_ou_raison_sociale' => ['required','string','max:255'],
            'type_contribuable' => ['required','in:personne_physique,personne_morale'],
            'regime_fiscal' => ['nullable','string','max:255'],
            'email' => ['required','email','max:255'],
            'telephone' => ['nullable','string','max:50'],
            'adresse' => ['nullable','string','max:255'],
            'fokontany' => ['nullable','string','max:255'],
            'password' => ['required','string','min:6','confirmed'],
        ]);

        ImmatriculationDemande::create([
            'nom_ou_raison_sociale' => $data['nom_ou_raison_sociale'],
            'type_contribuable' => $data['type_contribuable'],
            'regime_fiscal' => $data['regime_fiscal'] ?? null,
            'email' => $data['email'],
            'telephone' => $data['telephone'] ?? null,
            'adresse' => $data['adresse'] ?? null,
            'fokontany' => $data['fokontany'] ?? null,
            'mot_de_passe' => Hash::make($data['password']),
            'statut' => 'en_attente',
        ]);

        return response()->json(['message' => 'Votre demande d\'immatriculation a été enregistrée.'], 201);
    }

    public function approve(Request $request, ImmatriculationDemande $demande)
    {
        if ($demande->statut !== 'en_attente') {
            return response()->json(['message' => 'Cette demande a déjà été traitée.'], 422);
        }

        // Génération d'un NIF unique simple (2025XXXXXXX) – à adapter selon tes règles
        do {
            $nif = '2025'.str_pad((string)random_int(0, 9999999), 7, '0', STR_PAD_LEFT);
        } while (Contribuable::where('nif', $nif)->exists());

        $contribuable = Contribuable::create([
            'nif' => $nif,
            'nom_ou_raison_sociale' => $demande->nom_ou_raison_sociale,
            'type_contribuable' => $demande->type_contribuable,
            'regime_fiscal' => $demande->regime_fiscal,
            'date_creation' => now()->toDateString(),
            'capital_ariary' => 0,
            'rib' => null,
            'adresse' => $demande->adresse,
            'fokontany' => $demande->fokontany,
            'email' => $demande->email,
            'telephone' => $demande->telephone,
        ]);

        $user = User::create([
            'name' => $demande->nom_ou_raison_sociale,
            'email' => $demande->email,
            'password' => $demande->mot_de_passe,
            'contribuable_id' => $contribuable->id,
        ]);
        $user->assignRole('contribuable');

        $demande->update([
            'statut' => 'approuvee',
            'nif_attribue' => $nif,
        ]);

        return response()->json([
            'message' => 'Demande approuvée.',
            'nif' => $nif,
        ]);
    }

    public function login(Request $request)
    {
        $data = $request->validate([
            'nif' => ['required','string'],
            'password' => ['required','string'],
        ]);

        $contribuable = Contribuable::where('nif', $data['nif'])->first();
        if (!$contribuable) {
            throw ValidationException::withMessages([
                'nif' => ['NIF ou mot de passe invalide.'],
            ]);
        }

        $user = User::where('contribuable_id', $contribuable->id)->first();
        if (!$user || !Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages([
                'nif' => ['NIF ou mot de passe invalide.'],
            ]);
        }

        $token = $user->createToken('client')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'contribuable_id' => $contribuable->id,
                'nif' => $contribuable->nif,
                'name' => $user->name,
            ],
        ]);
    }

    public function startResetPassword(Request $request)
    {
        $data = $request->validate([
            'email' => ['required','email'],
        ]);

        $user = User::where('email', $data['email'])->first();
        if (!$user) {
            throw ValidationException::withMessages([
                'email' => ['Aucun compte ne correspond à cet email.'],
            ]);
        }

        return response()->json(['message' => 'Vous pouvez maintenant définir un nouveau mot de passe.']);
    }

    public function resetPassword(Request $request)
    {
        $data = $request->validate([
            'email' => ['required','email'],
            'password' => ['required','string','min:6','confirmed'],
        ]);

        $user = User::where('email', $data['email'])->first();
        if (!$user) {
            throw ValidationException::withMessages([
                'email' => ['Aucun compte ne correspond à cet email.'],
            ]);
        }

        $user->password = Hash::make($data['password']);
        $user->save();

        return response()->json(['message' => 'Mot de passe mis à jour.']);
    }
}
