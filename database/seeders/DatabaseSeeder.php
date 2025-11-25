<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Exécuter le seeder de rôles et permissions
        $this->call(RolePermissionSeeder::class);
        
        // Créer un administrateur par défaut
        $admin = User::firstOrCreate(
            ['email' => 'admin@dgi.local'],
            [
                'name' => 'Admin DGI',
                'password' => Hash::make('admin1234'),
                'email_verified_at' => now(),
            ]
        );
        
        // S'assurer que l'admin a le rôle admin
        if (!$admin->hasRole('admin')) {
            $admin->assignRole('admin');
        }
    }
}
