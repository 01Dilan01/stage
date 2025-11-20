<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Contribuable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Spatie\Permission\Middlewares\RoleMiddleware;

class ContribuableApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\RolesSeeder::class);
        $this->withoutMiddleware(RoleMiddleware::class);
    }

    public function test_admin_can_create_list_and_update_contribuable(): void
    {
        $admin = User::factory()->create(['email' => 'admin@dgi.local']);
        $admin->assignRole('admin');

        $this->actingAs($admin);

        // create
        $res = $this->postJson('/api/contribuables', [
            'nif' => '20250000001',
            'nom_ou_raison_sociale' => 'Test SARL',
            'type_contribuable' => 'personne_morale',
            'email' => 'test@example.com',
        ]);
        $res->assertCreated()->assertJsonStructure(['data' => ['id','nif']]);
        $id = $res['data']['id'];

        // list
        $this->getJson('/api/contribuables?per_page=5')->assertOk()->assertJsonStructure(['data']);

        // update
        $this->putJson("/api/contribuables/{$id}", [
            'nom_ou_raison_sociale' => 'Test Updated',
            'email' => 'test2@example.com',
        ])->assertOk()->assertJsonPath('data.nom_ou_raison_sociale', 'Test Updated');
    }

    public function test_contribuable_user_can_view_own_but_cannot_create(): void
    {
        $c = Contribuable::create([
            'nif' => '20250000002',
            'nom_ou_raison_sociale' => 'Alpha',
            'type_contribuable' => 'personne_physique',
            'email' => 'alpha@example.com',
        ]);
        $u = User::factory()->create(['email' => 'alpha@dgi.local', 'contribuable_id' => $c->id]);
        $u->assignRole('contribuable');
        $this->actingAs($u);

        $this->getJson("/api/contribuables/{$c->id}")->assertOk();
        $this->postJson('/api/contribuables', [
            'nif' => '20250000003',
            'nom_ou_raison_sociale' => 'Beta',
            'type_contribuable' => 'personne_physique',
            'email' => 'beta@example.com',
        ])->assertForbidden();
    }
}
