<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class ProTest extends TestCase
{
    use RefreshDatabase;

    private function admins(): User
    {
        return User::factory()->create(['email' => 'nestorsgames1337@gmail.com']);
    }

    public function test_lapa_atdod_lietotaja_pro_statusu(): void
    {
        $this->get('/')->assertOk()->assertSee('"lietotajs":null', false);

        $u = User::factory()->create(['premium' => true]);
        $this->actingAs($u)->get('/')->assertSee('"premium":true', false)->assertSee('"admins":false', false);
    }

    public function test_me_premium_un_termina_beigas(): void
    {
        $u = User::factory()->create();
        $this->actingAs($u)->getJson('/api/me/premium')->assertExactJson(['premium' => false, 'expiresAt' => null]);

        $u->pieskirtPro(1);
        $this->actingAs($u)->getJson('/api/me/premium')->assertJsonPath('premium', true);

        Carbon::setTestNow(now()->addMonths(2));
        $this->assertFalse($u->fresh()->irPro());
        Carbon::setTestNow();
    }

    public function test_pieskirsana_pagarina_aktivu_terminu(): void
    {
        Carbon::setTestNow('2026-01-31 12:00:00');
        $u = User::factory()->create();

        $u->pieskirtPro(1);
        $this->assertSame('2026-02-28', $u->premium_lidz->toDateString()); // nepārlec uz martu
        $u->pieskirtPro(1);
        $this->assertSame('2026-03-28', $u->premium_lidz->toDateString());
        Carbon::setTestNow();
    }

    public function test_tikai_admins_var_parvaldit_pro(): void
    {
        $skolens = User::factory()->create(['email' => 'skolens@skola.lv']);

        $this->getJson('/api/admin/users')->assertUnauthorized();
        $this->actingAs($skolens)->postJson('/api/admin/grant-premium', ['email' => 'skolens@skola.lv'])->assertForbidden();
        $this->assertFalse($skolens->fresh()->premium);
    }

    public function test_neapstiprinats_admina_epasts_nav_admins(): void
    {
        $viltnieks = User::factory()->unverified()->create(['email' => 'nestorsgames1337@gmail.com']);

        $this->actingAs($viltnieks)->getJson('/api/admin/users')->assertForbidden();
    }

    public function test_admins_pieskir_un_nonem_pro(): void
    {
        $skolens = User::factory()->create(['email' => 'skolens@skola.lv']);
        $admins = $this->admins();

        $this->actingAs($admins)->postJson('/api/admin/grant-premium', ['email' => 'SKOLENS@skola.lv', 'months' => 3])
            ->assertOk()->assertJsonPath('email', 'skolens@skola.lv');
        $this->assertTrue($skolens->fresh()->irPro());

        $this->actingAs($admins)->getJson('/api/admin/users')->assertOk()->assertJsonFragment(['email' => 'skolens@skola.lv', 'premium' => true]);

        $this->actingAs($admins)->postJson('/api/admin/revoke-premium', ['email' => 'skolens@skola.lv'])->assertOk();
        $this->assertFalse($skolens->fresh()->irPro());

        $this->actingAs($admins)->postJson('/api/admin/grant-premium', ['email' => 'nav@tads.lv'])->assertNotFound();
        $this->actingAs($admins)->postJson('/api/admin/grant-premium', ['email' => 'skolens@skola.lv', 'months' => 99])->assertJsonValidationErrors('months');
    }

    public function test_pro_komanda(): void
    {
        $u = User::factory()->create();

        $this->artisan('pro', ['epasts' => $u->email, 'menesi' => 2])->assertSuccessful();
        $this->assertTrue($u->fresh()->irPro());

        $this->artisan('pro', ['epasts' => $u->email, '--nonemt' => true])->assertSuccessful();
        $this->assertFalse($u->fresh()->irPro());
    }
}
