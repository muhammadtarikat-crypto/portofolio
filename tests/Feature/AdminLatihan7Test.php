<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminLatihan7Test extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_demo_admin_can_login_and_receive_bearer_token(): void
    {
        $user = User::factory()->create([
            'name' => 'Administrator Portofolio',
            'email' => 'muhammad.tarikat@gmail.com',
            'password' => '123456',
        ]);

        $response = $this->postJson('/api/login', [
            'email' => 'muhammad.tarikat@gmail.com',
            'password' => '123456',
        ]);

        $response->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.token_type', 'Bearer')
            ->assertJsonPath('data.user.email', $user->email);
    }

    public function test_admin_projects_require_a_sanctum_token(): void
    {
        $this->getJson('/api/admin/projects')->assertUnauthorized();
    }

    public function test_invalid_admin_credentials_return_401(): void
    {
        $this->postJson('/api/login', [
            'email' => 'muhammad.tarikat@gmail.com',
            'password' => 'password-salah',
        ])->assertUnauthorized()
            ->assertJsonPath('status', 'error');
    }

    public function test_authenticated_admin_can_create_update_and_delete_a_project(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $create = $this->postJson('/api/admin/projects', [
            'judul_proyek' => 'Aplikasi E-Commerce Laravel',
            'deskripsi' => 'Dashboard dan katalog e-commerce yang dibangun dengan Laravel.',
            'kategori' => 'Web App',
            'teknologi' => 'Laravel, MySQL',
            'link_demo' => 'https://example.test/demo',
            'link_github' => 'https://github.com/example/ecommerce',
        ]);

        $create->assertCreated()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.title', 'Aplikasi E-Commerce Laravel');

        $projectId = $create->json('data.id');
        $this->assertDatabaseHas('projects', [
            'id' => $projectId,
            'title' => 'Aplikasi E-Commerce Laravel',
        ]);

        $update = $this->putJson("/api/admin/projects/{$projectId}", [
            'title' => 'Aplikasi E-Commerce Laravel Versi Baru',
            'description' => 'Versi baru aplikasi e-commerce yang lebih lengkap.',
            'category' => 'RESTful API',
            'tags' => ['Laravel', 'REST API'],
            'demo_url' => 'https://example.test/demo',
            'repo_url' => 'https://github.com/example/ecommerce',
        ]);

        $update->assertOk()
            ->assertJsonPath('data.title', 'Aplikasi E-Commerce Laravel Versi Baru');

        $delete = $this->deleteJson("/api/admin/projects/{$projectId}");

        $delete->assertOk()
            ->assertJsonPath('status', 'success');
        $this->assertDatabaseMissing('projects', ['id' => $projectId]);
    }

    public function test_authenticated_admin_can_create_update_and_delete_a_skill(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $create = $this->postJson('/api/admin/skills', [
            'name' => 'Docker',
            'category' => 'Tools',
            'icon' => 'https://example.test/docker.svg',
            'sort' => 20,
        ]);

        $create->assertCreated()
            ->assertJsonPath('status', 'success');
        $skillId = $create->json('data.id');

        $this->putJson("/api/admin/skills/{$skillId}", [
            'name' => 'Docker Compose',
            'category' => 'Tools',
            'icon' => 'https://example.test/docker-compose.svg',
            'sort' => 21,
        ])->assertOk()
            ->assertJsonPath('data.name', 'Docker Compose');

        $this->deleteJson("/api/admin/skills/{$skillId}")
            ->assertOk();
        $this->assertDatabaseMissing('skills', ['id' => $skillId]);
    }

    public function test_logout_revokes_the_current_token(): void
    {
        User::factory()->create([
            'email' => 'muhammad.tarikat@gmail.com',
            'password' => '123456',
        ]);

        $login = $this->postJson('/api/login', [
            'email' => 'muhammad.tarikat@gmail.com',
            'password' => '123456',
        ]);
        $login->assertOk();
        $token = $login->json('data.token');

        $this->withToken($token)
            ->postJson('/api/logout')
            ->assertOk()
            ->assertJsonPath('status', 'success');

        $this->app['auth']->forgetGuards();

        $this->withToken($token)
            ->getJson('/api/me')
            ->assertUnauthorized();
    }
}
