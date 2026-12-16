<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class ImportetSupabaseTest extends TestCase
{
    use RefreshDatabase;

    public function test_parcel_lietotajus_paroles_pro_un_progresu(): void
    {
        // Supabase vietā: SQLite ar "auth" shēmu un tām pašām kolonnām
        config(['database.connections.supabase' => ['driver' => 'sqlite', 'database' => ':memory:', 'prefix' => '']]);
        $sb = DB::connection('supabase');
        $sb->statement("ATTACH DATABASE ':memory:' AS auth");
        $sb->statement('CREATE TABLE auth.users (id TEXT, email TEXT, encrypted_password TEXT, email_confirmed_at TEXT, created_at TEXT)');
        $sb->statement('CREATE TABLE profili (id TEXT, premium INTEGER, premium_lidz TEXT, stripe_klients TEXT)');
        $sb->statement('CREATE TABLE progress (lietotajs_id TEXT, dati TEXT)');

        // īsts Go bcrypt formāts ($2a$), kā Supabase to glabā
        $hash = preg_replace('/^\$2y\$/', '\$2a\$', password_hash('slepena123', PASSWORD_BCRYPT));
        $sb->table('auth.users')->insert([
            ['id' => 'u1', 'email' => 'Anna@skola.lv', 'encrypted_password' => $hash, 'email_confirmed_at' => '2026-12-05 10:00:00', 'created_at' => '2026-12-05 10:00:00'],
            ['id' => 'u2', 'email' => 'janis@skola.lv', 'encrypted_password' => '', 'email_confirmed_at' => null, 'created_at' => '2026-12-06 10:00:00'],
        ]);
        $sb->table('profili')->insert(['id' => 'u1', 'premium' => 1, 'premium_lidz' => '2027-03-01 00:00:00', 'stripe_klients' => null]);
        $sb->table('progress')->insert(['lietotajs_id' => 'u1', 'dati' => '{"xp":50,"lessonSeen":{}}']);

        $this->artisan('supabase:importet')->assertSuccessful();
        $this->artisan('supabase:importet')->assertSuccessful(); // otrreiz: nedublē

        $anna = User::where('email', 'anna@skola.lv')->firstOrFail();
        $this->assertTrue(Hash::check('slepena123', $anna->password));
        $this->assertTrue($anna->premium);
        $this->assertSame('2027-03-01', $anna->premium_lidz->toDateString());
        $this->assertTrue($anna->hasVerifiedEmail());
        $this->assertSame(50, $anna->progress->dati->xp);

        $this->assertFalse(User::where('email', 'janis@skola.lv')->firstOrFail()->premium);
        $this->assertDatabaseCount('users', 2);
        $this->assertDatabaseCount('progresi', 1);

        $this->postJson('/pieteikties', ['email' => 'anna@skola.lv', 'password' => 'slepena123'])->assertOk();
    }
}
