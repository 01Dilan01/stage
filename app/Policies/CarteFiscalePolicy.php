<?php

namespace App\Policies;

use App\Models\CarteFiscale;
use App\Models\User;

class CarteFiscalePolicy
{
    public function viewAny(User $user): bool { return true; }

    public function view(User $user, CarteFiscale $carte): bool
    {
        if ($user->hasAnyRole(['admin','agent'])) return true;
        return $user->contribuable_id === $carte->contribuable_id;
    }

    public function create(User $user): bool { return $user->hasAnyRole(['admin','agent']); }

    public function update(User $user, CarteFiscale $carte): bool
    {
        return $user->hasAnyRole(['admin','agent']);
    }

    public function delete(User $user, CarteFiscale $carte): bool
    {
        return $user->hasAnyRole(['admin','agent']);
    }
}
