<?php
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ContribuableController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DeclarationController;
use App\Http\Controllers\PaiementController;
use App\Http\Controllers\ReconciliationController;
use App\Http\Controllers\CarteFiscaleController;
use App\Http\Controllers\ClientAuthController;

Route::post('login', [AuthController::class, 'login']);
Route::post('client/login', [ClientAuthController::class, 'login']);
Route::post('client/register', [ClientAuthController::class, 'register']);
Route::post('client/forgot-password-start', [ClientAuthController::class, 'startResetPassword']);
Route::post('client/reset-password', [ClientAuthController::class, 'resetPassword']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('me', [AuthController::class, 'me']);
    Route::post('logout', [AuthController::class, 'logout']);
    // Lecture pour tous les utilisateurs authentifiés
    Route::apiResource('contribuables', ContribuableController::class)->only(['index', 'show']);
    Route::apiResource('declarations', DeclarationController::class)->only(['index', 'show']);
    // Paiements: les contribuables peuvent créer un paiement (store), l'admin gère update/destroy plus bas
    Route::apiResource('paiements', PaiementController::class)->only(['index', 'show', 'store']);
    Route::post('paiements/{id}/valider', [PaiementController::class, 'valider']);
    Route::get('paiements/{id}/receipt', [PaiementController::class, 'receipt']);
    Route::get('cartes/active', [CarteFiscaleController::class, 'active']);
    Route::get('cartes/{id}/pdf', [CarteFiscaleController::class, 'pdf']);
    Route::get('declarations/{id}/pdf', [DeclarationController::class, 'pdf']);

    // Création / mise à jour / suppression / soumission par le contribuable (autorisations via policies)
    Route::apiResource('declarations', DeclarationController::class)->only(['store', 'update', 'destroy']);
    Route::post('declarations/{id}/soumettre', [DeclarationController::class, 'submitDeclaration']);


    Route::delete('paiements/{paiement}/delete', [PaiementController::class, 'devDestroy']);

    // Route::post('admin/immatriculation/{demande}/approve', [ClientAuthController::class, 'approve']);
    // Route::post('admin/immatriculation/{demande}/reject', [ClientAuthController::class, 'reject']);
    
    // Écriture réservée aux rôles admin|agent
    // Route::middleware('role:admin|agent')->group(function () {
        Route::apiResource('contribuables', ContribuableController::class)->only(['store', 'update', 'destroy']);
        Route::post('declarations/{id}/valider', [DeclarationController::class, 'validateDeclaration']);
        Route::post('declarations/{id}/rejeter', [DeclarationController::class, 'rejectDeclaration']);

        // Gestion des paiements par l'admin
        Route::apiResource('paiements', PaiementController::class)->only(['update', 'destroy']);
        Route::get('admin/paiements/en-attente', [\App\Http\Controllers\Admin\AdminPaiementController::class, 'indexEnAttente']);
        Route::get('admin/paiements/valides', [\App\Http\Controllers\Admin\AdminPaiementController::class, 'indexHistorique']);
        Route::put('admin/paiements/{id}/status', [\App\Http\Controllers\Admin\AdminPaiementController::class, 'updateStatus']);
        Route::get('admin/paiements', [\App\Http\Controllers\Admin\AdminPaiementController::class, 'index']);

        Route::apiResource('rapprochements', ReconciliationController::class)->only(['index', 'store', 'show', 'destroy']);
        Route::apiResource('cartes-fiscales', CarteFiscaleController::class)->only(['store', 'update', 'destroy']);
    // });
});
