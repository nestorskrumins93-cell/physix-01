<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

// vienreizēja pārcelšana: Supabase lietotāji (ar parolēm), Pro statuss un progress -> Laravel
class ImportetSupabase extends Command
{
    protected $signature = 'supabase:importet';

    protected $description = 'Pārcelt lietotājus, Pro un progresu no Supabase (SUPABASE_DB_URL)';

    public function handle(): int
    {
        $sb = DB::connection('supabase');
        $profili = $sb->table('profili')->get()->keyBy('id');
        $progresi = $sb->table('progress')->get()->keyBy('lietotajs_id');

        DB::transaction(function () use ($sb, $profili, $progresi) {
            foreach ($sb->table('auth.users')->whereNotNull('email')->get() as $u) {
                $p = $profili[$u->id] ?? null;

                // Supabase bcrypt ir $2a$, PHP to pašu formātu sauc $2y$; bez paroles — nejauša (atjaunos ar "Aizmirsu paroli")
                $parole = $u->encrypted_password ? preg_replace('/^\$2a\$/', '\$2y\$', $u->encrypted_password) : bcrypt(Str::random(40));

                DB::table('users')->updateOrInsert(['email' => strtolower($u->email)], [
                    'password' => $parole,
                    'email_verified_at' => $u->email_confirmed_at,
                    'premium' => (bool) ($p->premium ?? false),
                    'premium_lidz' => $p->premium_lidz ?? null,
                    'stripe_klients' => $p->stripe_klients ?? null,
                    'created_at' => $u->created_at,
                    'updated_at' => now(),
                ]);

                if ($dati = $progresi[$u->id]->dati ?? null) {
                    $id = User::where('email', strtolower($u->email))->value('id');
                    DB::table('progresi')->updateOrInsert(['user_id' => $id], ['dati' => $dati, 'created_at' => now(), 'updated_at' => now()]);
                }

                $this->line(strtolower($u->email).(($p->premium ?? false) ? ' (Pro)' : ''));
            }
        });

        $this->info('Gatavs: '.User::count().' lietotāji, '.User::where('premium', true)->count().' ar Pro.');

        return self::SUCCESS;
    }
}
