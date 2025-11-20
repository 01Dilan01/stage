<?php

namespace App\Policies;

use App\Models\Paiement;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class PaiementPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool { return true; }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, Paiement $paiement): bool
    {
        if ($user->hasAnyRole(['admin','agent'])) return true;
        return $user->contribuable_id === $paiement->contribuable_id;
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        // Les admins/agents peuvent toujours créer des paiements
        if ($user->hasAnyRole(['admin','agent'])) {
            return true;
        }

        // Un utilisateur lié à un contribuable peut créer un paiement pour enregistrer son virement
        return (bool) $user->contribuable_id;
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, Paiement $paiement): bool
    {
        if ($user->hasAnyRole(['admin','agent'])) return true;
        return $user->contribuable_id === $paiement->contribuable_id;
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, Paiement $paiement): bool
    {
        return $user->hasAnyRole(['admin','agent']);
    }

    /**
     * Determine whether the user can validate a payment.
     */
    public function validatePayment(User $user, Paiement $paiement): bool
    {
        return $user->hasAnyRole(['admin','agent']) && $paiement->statut === 'en_attente';
    }

    /**
     * Determine whether the user can view pending payments.
     */
    public function viewPending(User $user): bool
    {
        return $user->hasAnyRole(['admin','agent']);
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, Paiement $paiement): bool
    {
        return $user->hasAnyRole(['admin','agent']);
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, Paiement $paiement): bool
    {
        return $user->hasAnyRole(['admin','agent']);
    }
}
