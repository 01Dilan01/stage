<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\RolesSeeder::class);
        // Admin user
        User::factory()->create([
            'name' => 'Admin',
            'email' => 'admin@dgi.local',
            'password' => bcrypt('admin1234'),
        ])->assignRole('admin');
    }

    public function test_login_returns_token(): void
    {
        $res = $this->postJson('/api/login', [
            'email' => 'admin@dgi.local',
            'password' => 'admin1234',
        ]);

        $res->assertOk();
        $res->assertJsonStructure(['token']);
    }
}
