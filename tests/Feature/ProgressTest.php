<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProgressTest extends TestCase
{
    use RefreshDatabase;

    public function test_viesim_nav_pieejas(): void
    {
        $this->getJson('/api/progress')->assertUnauthorized();
        $this->putJson('/api/progress', ['dati' => []])->assertUnauthorized();
    }

    public function test_jauns_lietotajs_sanem_tuksu_objektu(): void
    {
        $atbilde = $this->actingAs(User::factory()->create())->getJson('/api/progress')->assertOk();

        $this->assertStringContainsString('"dati":{}', $atbilde->getContent());
    }

    public function test_saglaba_un_atdod_progresu_ar_tuksiem_objektiem(): void
    {
        $lietotajs = User::factory()->create();
        $dati = ['xp' => 120, 'completed' => ['optika'], 'lessonSeen' => new \stdClass];

        $this->actingAs($lietotajs)->putJson('/api/progress', ['dati' => $dati])->assertNoContent();
        $this->actingAs($lietotajs)->putJson('/api/progress', ['dati' => $dati])->assertNoContent(); // otrreiz: atjauno, nevis dublē

        $saturs = $this->actingAs($lietotajs)->getJson('/api/progress')->assertJsonPath('dati.xp', 120)->getContent();
        $this->assertStringContainsString('"lessonSeen":{}', $saturs);
        $this->assertDatabaseCount('progresi', 1);
    }

    public function test_noraida_nederigus_un_parak_lielus_datus(): void
    {
        $lietotajs = User::factory()->create();

        $this->actingAs($lietotajs)->putJson('/api/progress', ['dati' => 'teksts'])->assertStatus(422);
        $this->actingAs($lietotajs)->putJson('/api/progress', ['dati' => ['x' => str_repeat('a', 300_000)]])->assertStatus(413);
    }

    public function test_lietotajs_redz_tikai_savu_progresu(): void
    {
        $anna = User::factory()->create();
        $janis = User::factory()->create();
        $this->actingAs($anna)->putJson('/api/progress', ['dati' => ['xp' => 999]]);

        $this->actingAs($janis)->getJson('/api/progress')->assertJsonMissingPath('dati.xp');
    }
}
