<?php

use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\AdminImmatriculationController;
use App\Http\Controllers\DeclarationController;
use App\Http\Controllers\CarteFiscaleController;
use App\Http\Controllers\PaiementController as WebPaiementController;
use App\Models\ImmatriculationDemande;
use App\Models\Declaration;
use App\Models\Paiement;
use App\Models\Contribuable;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        $immatriculationsEnAttente = ImmatriculationDemande::where('statut', 'en_attente')->count();
        $immatriculationsApprouvees = ImmatriculationDemande::where('statut', 'approuvee')->count();
        $declarationsEnAttente = Declaration::where('statut', 'en_attente')->count();
        $totalPaiementsValides = Paiement::where('statut', 'valide')->sum('montant');
        $declarationsValideesMois = Declaration::where('statut', 'validee')
            ->whereMonth('created_at', now()->month)
            ->whereYear('created_at', now()->year)
            ->count();
        $paiementsEnAttente = Paiement::where('statut', 'en_attente')->count();

        $recentImmatriculations = ImmatriculationDemande::orderByDesc('created_at')
            ->limit(5)
            ->get(['id', 'nom_ou_raison_sociale', 'email', 'statut', 'nif_attribue', 'created_at']);

        return Inertia::render('dashboard', [
            'stats' => [
                'immatriculations_en_attente' => $immatriculationsEnAttente,
                'immatriculations_approuvees' => $immatriculationsApprouvees,
                'declarations_en_attente' => $declarationsEnAttente,
                'total_paiements_valides' => $totalPaiementsValides,
                'declarations_validees_mois' => $declarationsValideesMois,
                'paiements_en_attente' => $paiementsEnAttente,
            ],
            'recent_immatriculations' => $recentImmatriculations,
        ]);
    })->name('dashboard');

    // Liste des déclarations pour l'admin (Inertia rend la page React admin/declarations)
    Route::get('admin/declarations', function () {
        $declarations = Declaration::with('contribuable')
            ->orderByDesc('id')
            ->limit(100)
            ->get();

        return Inertia::render('admin/declarations', [
            'declarations' => $declarations,
        ]);
    })->name('admin.declarations');

    // Gestion des cartes fiscales pour l'admin
    Route::get('admin/cartes-fiscales', function () {
        $contribuables = Contribuable::with([
            'cartesFiscales' => function ($q) {
                $q->orderByDesc('date_delivrance');
            }
        ])->orderBy('nom_ou_raison_sociale')->get();

        return Inertia::render('admin/cartes-fiscales', [
            'contribuables' => $contribuables,
        ]);
    })->name('admin.cartes-fiscales');

    Route::post('admin/cartes-fiscales/{contribuable}/generer', [CarteFiscaleController::class, 'generate'])
        ->name('admin.cartes-fiscales.generer');

    // Reçus de paiements (ordre de virement) accessibles via l'auth web
    Route::get('paiements/{id}/receipt', [WebPaiementController::class, 'receipt'])
        ->name('paiements.receipt');

    // Gestion des contribuables (profil, RIB, banque, coordonnées)
    Route::get('admin/contribuables', function () {
        $contribuables = Contribuable::orderBy('nom_ou_raison_sociale')->paginate(50);

        return Inertia::render('admin/contribuables', [
            'contribuables' => $contribuables,
        ]);
    })->name('admin.contribuables');

    Route::put('admin/contribuables/{contribuable}', [\App\Http\Controllers\ContribuableController::class, 'update'])
        ->name('admin.contribuables.update');
    // Ajoutez cette route avec les autres routes admin
    Route::get('admin/cartes-fiscales/{contribuable}/pdf', [CarteFiscaleController::class, 'generatePdf'])
        ->name('admin.cartes-fiscales.pdf');

    // Actions de validation / rejet via web (admin)
    Route::post('admin/declarations/{id}/valider', [DeclarationController::class, 'validateDeclaration'])
        ->name('admin.declarations.valider');
    Route::post('admin/declarations/{id}/rejeter', [DeclarationController::class, 'rejectDeclaration'])
        ->name('admin.declarations.rejeter');

    Route::get('admin/immatriculations', [AdminImmatriculationController::class, 'index'])
        ->name('admin.immatriculations');
    Route::prefix('admin')->group(function () {
        Route::post(
            '/immatriculation/{demande}/approve',
            [AdminImmatriculationController::class, 'approve']
        )->withoutMiddleware(HandleInertiaRequests::class);

        Route::post(
            '/immatriculation/{demande}/reject',
            [AdminImmatriculationController::class, 'reject']
        )->withoutMiddleware(HandleInertiaRequests::class);
    });


    Route::get('admin/declarations/{id}/pdf', [DeclarationController::class, 'pdf'])
        ->name('admin.declarations.pdf');

    // Routes pour la gestion des paiements (admin)
    Route::get('admin/paiements', [\App\Http\Controllers\Admin\AdminPaiementController::class, 'index'])
        ->name('admin.paiements.index');
    Route::get('admin/paiements/{paiement}/telecharger-recu', [\App\Http\Controllers\Admin\AdminPaiementController::class, 'telechargerRecu'])
        ->name('admin.paiements.telecharger-recu');
    Route::put('admin/paiements/{id}/status', [\App\Http\Controllers\Admin\AdminPaiementController::class, 'updateStatus'])
        ->name('admin.paiements.status');
});

// Démo front TVA (SPA Inertia, consomme l'API Sanctum)
Route::get('/tva', function () {
    return Inertia::render('tva/index');
});

// Routes de l'application SPA
Route::get('/app/{any?}', function () {
    return Inertia::render('spa/App');
})->where('any', '.*')
    ->name('spa');

// Rediriger les routes admin vers la SPA si nécessaire
Route::get('/admin/{any?}', function () {
    return redirect()->route('spa', ['any' => 'admin']);
})->where('any', '.*');

// Ajoutez cette nouvelle route avec les autres routes admin
Route::get('admin/contribuables/{contribuable}/historique-cartes', [CarteFiscaleController::class, 'history'])
    ->name('admin.contribuables.cartes.historique');
require __DIR__ . '/settings.php';
require __DIR__ . '/auth.php';
