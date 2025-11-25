<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;
use App\Models\User;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        // Réinitialiser les rôles et permissions en cache
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        // Créer les permissions
        $permissions = [
            'view immatriculation demands',
            'approve immatriculation',
            'reject immatriculation',
            'manage immatriculation',
        ];

        foreach ($permissions as $permission) {
            Permission::findOrCreate($permission);
        }

        // Créer les rôles et attribuer les permissions
        $adminRole = Role::findOrCreate('admin');
        $adminPermissions = [
            'view immatriculation demands',
            'approve immatriculation',
            'reject immatriculation',
            'manage immatriculation',
        ];
        $adminRole->syncPermissions($adminPermissions);

        // Créer un utilisateur admin si non existant
        $admin = User::firstOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Administrateur',
                'password' => bcrypt('password'),
                'email_verified_at' => now(),
            ]
        );

        // Attribuer le rôle admin à l'utilisateur
        if (!$admin->hasRole('admin')) {
            $admin->assignRole('admin');
        }

        $this->command->info('Rôles et permissions créés avec succès !');
    }
}
