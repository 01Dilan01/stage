<?php

namespace App\Policies;

use App\Models\Contribuable;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class ContribuablePolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return true;
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, Contribuable $contribuable): bool
    {
        if ($user->hasAnyRole(['admin','agent'])) return true;
        return $user->contribuable_id === $contribuable->id;
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->hasAnyRole(['admin','agent']);
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, Contribuable $contribuable): bool
    {
        if ($user->hasAnyRole(['admin','agent'])) return true;
        return $user->contribuable_id === $contribuable->id;
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, Contribuable $contribuable): bool
    {
        return $user->hasAnyRole(['admin','agent']);
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, Contribuable $contribuable): bool
    {
        return false;
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, Contribuable $contribuable): bool
    {
        return false;
    }
}
