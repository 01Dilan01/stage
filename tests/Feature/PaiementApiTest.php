<?php

namespace Tests\Feature;

use App\Models\Contribuable;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Spatie\Permission\Middlewares\RoleMiddleware;

class PaiementApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\RolesSeeder::class);
        $this->withoutMiddleware(RoleMiddleware::class);
    }

    public function test_admin_can_create_mark_valid_and_download_receipt(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');
        $this->actingAs($admin);

        $c = Contribuable::create([
            'nif' => '20250002000',
            'nom_ou_raison_sociale' => 'Omega',
            'type_contribuable' => 'personne_morale',
            'email' => 'omega@example.com',
        ]);

        $p = $this->postJson('/api/paiements', [
            'contribuable_id' => $c->id,
            'date_paiement' => '2025-11-06',
            'montant' => 2500000,
            'mode_paiement' => 'simulateur',
        ])->assertCreated();

        $pid = $p['data']['id'];

        $this->putJson("/api/paiements/{$pid}", ['statut' => 'valide'])
            ->assertOk()->assertJsonPath('data.statut', 'valide');

        $res = $this->get("/api/paiements/{$pid}/receipt");
        $res->assertOk();
        $res->assertHeader('content-type');
    }
}
