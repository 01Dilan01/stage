<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Contribuable;
use App\Models\Declaration;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Spatie\Permission\Middlewares\RoleMiddleware;

class DeclarationApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\RolesSeeder::class);
        $this->withoutMiddleware(RoleMiddleware::class);
    }

    public function test_admin_can_create_validate_and_reject_declaration(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');
        $this->actingAs($admin);

        $c = Contribuable::create([
            'nif' => '20250001000',
            'nom_ou_raison_sociale' => 'Delta',
            'type_contribuable' => 'personne_morale',
            'email' => 'delta@example.com',
        ]);

        $res = $this->postJson('/api/declarations', [
            'contribuable_id' => $c->id,
            'periode_imposition' => '2025-10',
            'montant_total' => 1234500,
            'date_declaration' => '2025-11-01',
            'nature_impot' => 'TVA',
        ])->assertCreated();
        $id = $res['data']['id'];

        $this->postJson("/api/declarations/{$id}/valider")->assertOk()->assertJsonPath('data.statut','validee');
        $this->postJson("/api/declarations/{$id}/rejeter")->assertOk()->assertJsonPath('data.statut','rejetee');
    }
}
