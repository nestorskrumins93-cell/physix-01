<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class KontsTest extends TestCase
{
    use RefreshDatabase;

    public function test_registracija_piesaka_lietotaju(): void
    {
        $this->postJson('/registreties', ['email' => 'janis@skola.lv', 'password' => 'drosaparole'])
            ->assertCreated()->assertJsonPath('epasts', 'janis@skola.lv');

        $this->assertAuthenticated();
    }

    public function test_registracija_noraida_isu_paroli_un_dublikatu(): void
    {
        User::factory()->create(['email' => 'janis@skola.lv']);

        $this->postJson('/registreties', ['email' => 'janis@skola.lv', 'password' => 'drosaparole'])->assertJsonValidationErrors('email');
        $this->postJson('/registreties', ['email' => 'cits@skola.lv', 'password' => '123'])->assertJsonValidationErrors('password');
    }

    public function test_pieteiksanas_un_izrakstisanas(): void
    {
        $lietotajs = User::factory()->create();

        $this->postJson('/pieteikties', ['email' => $lietotajs->email, 'password' => 'nepareiza'])->assertJsonValidationErrors('email');
        $this->assertGuest();

        $this->postJson('/pieteikties', ['email' => $lietotajs->email, 'password' => 'password'])->assertOk();
        $this->assertAuthenticatedAs($lietotajs);

        $this->postJson('/izrakstities')->assertNoContent();
        $this->assertGuest();
    }

    public function test_paroles_atjaunosana(): void
    {
        Notification::fake();
        $lietotajs = User::factory()->create();

        $this->postJson('/parole/aizmirsu', ['email' => $lietotajs->email])->assertOk();
        $this->postJson('/parole/aizmirsu', ['email' => 'nav@tads.lv'])->assertOk(); // neatklāj, vai konts pastāv

        Notification::assertSentTo($lietotajs, ResetPassword::class, function (ResetPassword $n) use ($lietotajs) {
            $this->get('/parole/atjaunot/'.$n->token.'?email='.$lietotajs->email)->assertOk()->assertSee('Jauna parole');

            $this->post('/parole/atjaunot', [
                'token' => $n->token, 'email' => $lietotajs->email,
                'password' => 'jaunaparole', 'password_confirmation' => 'jaunaparole',
            ])->assertRedirect('/#/konts');

            return Hash::check('jaunaparole', $lietotajs->fresh()->password);
        });
    }
}
