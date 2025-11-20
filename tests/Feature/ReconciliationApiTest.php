<?php

namespace Tests\Feature;

use App\Models\Contribuable;
use App\Models\Declaration;
use App\Models\Paiement;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Spatie\Permission\Middlewares\RoleMiddleware;

class ReconciliationApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\RolesSeeder::class);
        $this->withoutMiddleware(RoleMiddleware::class);
    }

    public function test_admin_can_reconcile_declaration_and_paiement(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');
        $this->actingAs($admin);

        $c = Contribuable::create([
            'nif' => '20250003000',
            'nom_ou_raison_sociale' => 'Sigma',
            'type_contribuable' => 'personne_morale',
            'email' => 'sigma@example.com',
        ]);

        $d = Declaration::create([
            'contribuable_id' => $c->id,
            'ref_declaration' => 'DECL-202510-0001',
            'periode_imposition' => '2025-10',
            'montant_total' => 1000000,
            'date_declaration' => '2025-11-01',
            'nature_impot' => 'TVA',
            'statut' => 'validee',
        ]);

        $p = Paiement::create([
            'contribuable_id' => $c->id,
            'ref_paiement' => 'PAY-20251106-0001',
            'date_paiement' => '2025-11-06',
            'montant' => 600000,
            'mode_paiement' => 'simulateur',
            'statut' => 'valide',
        ]);

        $this->postJson('/api/rapprochements', [
            'declaration_id' => $d->id,
            'paiement_id' => $p->id,
            'montant_associe' => 600000,
        ])->assertCreated();
    }
}
