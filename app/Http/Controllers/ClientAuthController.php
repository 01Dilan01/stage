<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Contribuable;
use App\Models\ImmatriculationDemande;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;

use Inertia\Inertia;
use Inertia\Response;


class ClientAuthController extends Controller
{
    public function register(Request $request)
    {
        $data = $request->validate([
            'nom_ou_raison_sociale' => ['required', 'string', 'max:255'],
            'type_contribuable' => ['required', 'in:personne_physique,personne_morale'],
            'regime_fiscal' => ['nullable', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:immatriculation_demandes,email'],
            'telephone' => ['nullable', 'string', 'max:50'],
            'adresse' => ['nullable', 'string', 'max:255'],
            'fokontany' => ['nullable', 'string', 'max:255'],
            'password' => ['required', 'string', 'min:6', 'confirmed'],
        ]);

        // Vérifier si une demande existe déjà avec cet email
        if (ImmatriculationDemande::where('email', $data['email'])->exists()) {
            return response()->json([
                'message' => 'Une demande avec cet email existe déjà.',
                'errors' => ['email' => ['Une demande avec cet email existe déjà.']]
            ], 422);
        }

        User::create([
            'name' => $data['nom_ou_raison_sociale'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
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
            'nif_attribue' => null, // Aucun NIF attribué à ce stade
        ]);

        return response()->json([
            'message' => 'Votre demande d\'immatriculation a été enregistrée avec succès. Elle est en attente de validation par un administrateur.'
        ], 201);
    }

    public function approve(ImmatriculationDemande $demande)
    {

        if ($demande->statut !== 'en_attente') {
            return $this->respondWithError('Cette demande a déjà été traitée.', 422);
        }

        if (Contribuable::where('email', $demande->email)->exists()) {
            return $this->respondWithError('Un compte avec cet email existe déjà.', 422);
        }

        // Génération d'un NIF unique
        do {
            $nif = '2025' . str_pad((string) random_int(0, 9999999), 7, '0', STR_PAD_LEFT);
        } while (Contribuable::where('nif', $nif)->exists());

        try {
            DB::beginTransaction();

            // Création du contribuable
            $contribuable = Contribuable::create([
                'nif' => $nif,
                'type_contribuable' => $demande->type_contribuable,
                'nom_ou_raison_sociale' => $demande->nom_ou_raison_sociale,
                'email' => $demande->email,
                'telephone' => $demande->telephone,
                'adresse' => $demande->adresse,
                'fokontany' => $demande->fokontany,
                'password' => $demande->password,
                'statut' => 'actif',
            ]);

            // Mise à jour de la demande
            $demande->update([
                'statut' => 'approuvee',
                'nif_attribue' => $nif,
                'traite_par' => auth()->id(),
                'traite_le' => now(),
            ]);

            // Envoyer un email de confirmation avec le NIF
            // Mail::to($demande->email)->send(new DemandeApprouveeMail($nif, $demande->email));

            DB::commit();

            return $this->respondWithSuccess('Demande approuvée avec succès.', ['nif' => $nif]);

        } catch (\Exception $e) {
            DB::rollBack();
            \Log::error('Erreur lors de l\'approbation: ' . $e->getMessage());
            return $this->respondWithError('Une erreur est survenue lors du traitement de la demande.', 500);
        }
    }

    public function reject(Request $request, ImmatriculationDemande $demande)
    {
        if ($demande->statut !== 'en_attente') {
            return $this->respondWithError('Cette demande a déjà été traitée.', 422);
        }

        $request->validate([
            'raison_rejet' => 'required|string|max:1000'
        ]);

        try {
            $demande->update([
                'statut' => 'rejetee',
                'raison_rejet' => $request->raison_rejet,
                'traite_par' => auth()->id(),
                'traite_le' => now(),
            ]);

            // Envoyer un email de rejet
            // Mail::to($demande->email)->send(new DemandeRejeteeMail($request->raison_rejet));

            return $this->respondWithSuccess('La demande a été rejetée avec succès.');

        } catch (\Exception $e) {
            \Log::error('Erreur lors du rejet: ' . $e->getMessage());
            return $this->respondWithError('Une erreur est survenue lors du rejet de la demande.', 500);
        }
    }

    public function login(Request $request)
    {
        $data = $request->validate([
            'nif' => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);

        $contribuable = Contribuable::where('nif', $data['nif'])->first();
        if (!$contribuable) {
            throw ValidationException::withMessages([
                'nif' => ['NIF ou mot de passe invalide.'],
            ]);
        }

        $user = User::where('email', $contribuable->email)->first();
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
            'email' => ['required', 'email'],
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
            'email' => ['required', 'email'],
            'password' => ['required', 'string', 'min:6', 'confirmed'],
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

    // Add these helper methods to your controller
    protected function respondWithSuccess($message, $data = [])
    {
        $response = [
            'success' => true,
            'message' => $message,
        ] + $data;

        if (request()->expectsJson()) {
            return response()->json($response);
        }

        return back()->with('success', $message);
    }

    protected function respondWithError($message, $status = 400, $errors = [])
    {
        $response = [
            'success' => false,
            'message' => $message,
            'errors' => $errors,
        ];

        if (request()->expectsJson()) {
            return response()->json($response, $status);
        }

        return back()->with('error', $message);
    }
}

