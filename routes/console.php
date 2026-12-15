<?php

use App\Models\User;
use Illuminate\Support\Facades\Artisan;

// rezerves ceļš bez pārlūka: php artisan pro epasts@piemers.lv 3   (vai --nonemt)
Artisan::command('pro {epasts} {menesi=1} {--nonemt : Noņemt Pro}', function (string $epasts, int $menesi) {
    $lietotajs = User::whereRaw('lower(email) = ?', [strtolower($epasts)])->first();
    if (! $lietotajs) {
        $this->error("Lietotājs $epasts nav atrasts.");

        return 1;
    }

    $this->option('nonemt') ? $lietotajs->nonemtPro() : $lietotajs->pieskirtPro($menesi);
    $this->info($epasts.': '.($lietotajs->irPro() ? 'Pro līdz '.$lietotajs->premium_lidz->format('d.m.Y') : 'bez Pro'));
})->purpose('Piešķirt vai noņemt Physix Pro');
