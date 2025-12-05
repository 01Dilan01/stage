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
        // Validation des champs de base
        $data = $request->validate([
            // Informations de base
            'nom_ou_raison_sociale' => ['required', 'string', 'max:255'],
            'type_contribuable' => ['required', 'in:personne_physique,personne_morale'],
            'regime_fiscal' => ['required', 'string', 'max:255'],
            'statut_tva' => ['nullable', 'string', 'max:50'],
            'date_creation' => ['nullable', 'date'],
            'date_debut_activite' => ['required', 'date'],

            // Coordonnées
            'email' => ['required', 'email', 'max:255', 'unique:immatriculation_demandes,email'],
            'telephone' => ['required', 'string', 'max:50'],
            'telephone_secondaire' => ['nullable', 'string', 'max:50'],
            'site_web' => ['nullable', 'url', 'max:255'],
            'adresse' => ['required', 'string', 'max:255'],
            'fokontany' => ['required', 'string', 'max:255'],
            'adresse_professionnelle' => ['nullable', 'string', 'max:255'],
            'adresse_residence' => ['nullable', 'string', 'max:255'],
            'lieu_exploitation' => ['nullable', 'string', 'max:255'],

            // Informations spécifiques
            'sexe' => ['nullable', 'string', 'in:M,F'],
            'date_naissance' => ['nullable', 'date'],
            'lieu_naissance' => ['nullable', 'string', 'max:255'],
            'nationalite' => ['nullable', 'string', 'max:100'],
            'cin_passeport' => ['nullable', 'string', 'max:50'],
            'date_delivrance_cin' => ['nullable', 'date'],
            'lieu_delivrance_cin' => ['nullable', 'string', 'max:255'],
            'nature_activite' => ['nullable', 'string', 'max:255'],

            // Champs pour personne morale
            'sigle' => ['nullable', 'string', 'max:100'],
            'forme_juridique' => ['nullable', 'string', 'max:100'],
            'num_rcs' => ['nullable', 'string', 'max:50'],
            'date_rcs' => ['nullable', 'date'],
            'num_stat' => ['nullable', 'string', 'max:50'],
            'objet_social' => ['nullable', 'string'],
            'capital_ariary' => ['nullable', 'numeric'],
            'adresse_siege_social' => ['nullable', 'string', 'max:255'],
            'adresse_etablissements_secondaires' => ['nullable', 'string'],

            // Représentant légal
            'nom_representant' => ['nullable', 'string', 'max:255'],
            'date_naissance_representant' => ['nullable', 'date'],
            'lieu_naissance_representant' => ['nullable', 'string', 'max:255'],
            'fonction_representant' => ['nullable', 'string', 'max:100'],
            'cin_representant' => ['nullable', 'string', 'max:50'],
            'adresse_representant' => ['nullable', 'string', 'max:255'],
            'telephone_representant' => ['nullable', 'string', 'max:50'],
            'email_representant' => ['nullable', 'email', 'max:255'],

            // Sécurité
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        // Vérifier si une demande existe déjà avec cet email
        if (ImmatriculationDemande::where('email', $data['email'])->exists()) {
            return response()->json([
                'message' => 'Une demande avec cet email existe déjà.',
                'errors' => ['email' => ['Une demande avec cet email existe déjà.']]
            ], 422);
        }

        try {
            DB::beginTransaction();

            // Création de l'utilisateur
            $user = User::create([
                'name' => $data['nom_ou_raison_sociale'],
                'email' => $data['email'],
                'password' => Hash::make($data['password']),
            ]);

            // Création de la demande d'immatriculation
            $demande = ImmatriculationDemande::create([
                'user_id' => $user->id,
                'nom_ou_raison_sociale' => $data['nom_ou_raison_sociale'],
                'type_contribuable' => $data['type_contribuable'],
                'regime_fiscal' => $data['regime_fiscal'],
                'statut_tva' => $data['statut_tva'] ?? null,
                'email' => $data['email'],
                'telephone' => $data['telephone'],
                'telephone_secondaire' => $data['telephone_secondaire'] ?? null,
                'site_web' => $data['site_web'] ?? null,
                'adresse' => $data['adresse'],
                'fokontany' => $data['fokontany'],
                'adresse_professionnelle' => $data['adresse_professionnelle'] ?? null,
                'adresse_residence' => $data['adresse_residence'] ?? null,
                'lieu_exploitation' => $data['lieu_exploitation'] ?? null,
                'date_creation' => $data['date_creation'] ?? null,
                'date_debut_activite' => $data['date_debut_activite'],
                'mot_de_passe' => Hash::make($data['password']),
                'statut' => 'en_attente',
                'nif_attribue' => null,

                // Champs spécifiques personne physique
                'sexe' => $data['sexe'] ?? null,
                'date_naissance' => $data['date_naissance'] ?? null,
                'lieu_naissance' => $data['lieu_naissance'] ?? null,
                'nationalite' => $data['nationalite'] ?? null,
                'cin_passeport' => $data['cin_passeport'] ?? null,
                'date_delivrance_cin' => $data['date_delivrance_cin'] ?? null,
                'lieu_delivrance_cin' => $data['lieu_delivrance_cin'] ?? null,
                'nature_activite' => $data['nature_activite'] ?? null,

                // Champs personne morale
                'sigle' => $data['sigle'] ?? null,
                'forme_juridique' => $data['forme_juridique'] ?? null,
                'num_rcs' => $data['num_rcs'] ?? null,
                'date_rcs' => $data['date_rcs'] ?? null,
                'num_stat' => $data['num_stat'] ?? null,
                'objet_social' => $data['objet_social'] ?? null,
                'capital_ariary' => $data['capital_ariary'] ?? null,
                'adresse_siege_social' => $data['adresse_siege_social'] ?? null,
                'adresse_etablissements_secondaires' => $data['adresse_etablissements_secondaires'] ?? null,

                // Représentant légal
                'nom_representant' => $data['nom_representant'] ?? null,
                'date_naissance_representant' => $data['date_naissance_representant'] ?? null,
                'lieu_naissance_representant' => $data['lieu_naissance_representant'] ?? null,
                'fonction_representant' => $data['fonction_representant'] ?? null,
                'cin_representant' => $data['cin_representant'] ?? null,
                'adresse_representant' => $data['adresse_representant'] ?? null,
                'telephone_representant' => $data['telephone_representant'] ?? null,
                'email_representant' => $data['email_representant'] ?? null,
            ]);

            // Envoyer un email de confirmation
            // Mail::to($user->email)->send(new DemandeImmatriculationSoumise($demande));

            DB::commit();

            return response()->json([
                'message' => 'Votre demande d\'immatriculation a été enregistrée avec succès. Elle est en attente de validation par un administrateur.',
                'demande' => $demande
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            \Log::error('Erreur lors de l\'enregistrement de la demande: ' . $e->getMessage());
            return response()->json([
                'message' => 'Une erreur est survenue lors de l\'enregistrement de votre demande.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function approve(ImmatriculationDemande $demande)
    {
        if ($demande->statut !== 'en_attente') {
            return response()->json([
                'message' => 'Cette demande a déjà été traitée.',
                'errors' => ['statut' => ['Cette demande a déjà été traitée.']]
            ], 422);
        }

        if (Contribuable::where('email', $demande->email)->exists()) {
            return response()->json([
                'message' => 'Un compte avec cet email existe déjà.',
                'errors' => ['email' => ['Un compte avec cet email existe déjà.']]
            ], 422);
        }

        // Génération d'un NIF unique
        do {
            $nif = date('Y') . str_pad((string) random_int(0, 9999999), 7, '0', STR_PAD_LEFT);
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
                'telephone_secondaire' => $demande->telephone_secondaire,
                'site_web' => $demande->site_web,
                'adresse' => $demande->adresse,
                'fokontany' => $demande->fokontany,
                'adresse_professionnelle' => $demande->adresse_professionnelle,
                'adresse_residence' => $demande->adresse_residence,
                'lieu_exploitation' => $demande->lieu_exploitation,
                'date_creation' => $demande->date_creation,
                'date_debut_activite' => $demande->date_debut_activite,
                'password' => $demande->mot_de_passe,
                'statut' => 'actif',
                'statut_tva' => $demande->statut_tva,
                'regime_fiscal' => $demande->regime_fiscal,

                // Champs spécifiques personne physique
                'sexe' => $demande->sexe,
                'date_naissance' => $demande->date_naissance,
                'lieu_naissance' => $demande->lieu_naissance,
                'nationalite' => $demande->nationalite,
                'cin_passeport' => $demande->cin_passeport,
                'date_delivrance_cin' => $demande->date_delivrance_cin,
                'lieu_delivrance_cin' => $demande->lieu_delivrance_cin,
                'nature_activite' => $demande->nature_activite,

                // Champs personne morale
                'sigle' => $demande->sigle,
                'forme_juridique' => $demande->forme_juridique,
                'num_rcs' => $demande->num_rcs,
                'date_rcs' => $demande->date_rcs,
                'num_stat' => $demande->num_stat,
                'objet_social' => $demande->objet_social,
                'capital_ariary' => $demande->capital_ariary,
                'adresse_siege_social' => $demande->adresse_siege_social,
                'adresse_etablissements_secondaires' => $demande->adresse_etablissements_secondaires,

                // Représentant légal
                'nom_representant' => $demande->nom_representant,
                'date_naissance_representant' => $demande->date_naissance_representant,
                'lieu_naissance_representant' => $demande->lieu_naissance_representant,
                'fonction_representant' => $demande->fonction_representant,
                'cin_representant' => $demande->cin_representant,
                'adresse_representant' => $demande->adresse_representant,
                'telephone_representant' => $demande->telephone_representant,
                'email_representant' => $demande->email_representant,
            ]);


            // Mise à jour de la demande
            $demande->update([
                'statut' => 'approuvee',
                'nif_attribue' => $nif,
                'traite_par' => auth()->id(),
                'traite_le' => now(),
                'contribuable_id' => $contribuable->id,
            ]);

            // Envoyer un email de confirmation avec le NIF
            // Mail::to($demande->email)->send(new DemandeApprouveeMail($nif, $demande->email));

            DB::commit();

            return response()->json([
                'message' => 'Demande approuvée avec succès.',
                'nif' => $nif,
                'contribuable' => $contribuable
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            \Log::error('Erreur lors de l\'approbation: ' . $e->getMessage());
            return response()->json([
                'message' => 'Une erreur est survenue lors du traitement de la demande.',
                'error' => $e->getMessage()
            ], 500);
        }
    }
    public function reject(Request $request, ImmatriculationDemande $demande)
    {
        if ($demande->statut !== 'en_attente') {
            return response()->json([
                'message' => 'Cette demande a déjà été traitée.',
                'errors' => ['statut' => ['Cette demande a déjà été traitée.']]
            ], 422);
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

            return response()->json([
                'message' => 'La demande a été rejetée avec succès.',
                'demande' => $demande
            ]);

        } catch (\Exception $e) {
            \Log::error('Erreur lors du rejet: ' . $e->getMessage());
            return response()->json([
                'message' => 'Une erreur est survenue lors du rejet de la demande.',
                'error' => $e->getMessage()
            ], 500);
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

