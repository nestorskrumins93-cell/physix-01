<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\Auth\ParoleController;
use App\Http\Controllers\Auth\RegistracijaController;
use App\Http\Controllers\Auth\SesijaController;
use App\Http\Controllers\ProgressController;
use Illuminate\Foundation\Auth\EmailVerificationRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// lietotne (pārējā maršrutēšana notiek pārlūkā: #/kurss, #/profils ...)
Route::get('/', function (Request $request) {
    $u = $request->user();

    return view('lietotne', ['serveris' => [
        'lietotajs' => $u ? ['id' => $u->id, 'epasts' => $u->email, 'admins' => $u->irAdmins(), ...$u->proStatuss()] : null,
        'zinojums' => session('statuss'),
    ]]);
})->name('sakums');

// konts: ierobežots skaits mēģinājumu minūtē
Route::middleware('throttle:10,1')->group(function () {
    Route::post('/pieteikties', [SesijaController::class, 'store']);
    Route::post('/registreties', RegistracijaController::class);
    Route::post('/parole/aizmirsu', [ParoleController::class, 'sutitSaiti']);
    Route::post('/parole/atjaunot', [ParoleController::class, 'atjaunot'])->name('password.update');
});
Route::get('/parole/atjaunot/{token}', [ParoleController::class, 'forma'])->name('password.reset');

Route::middleware('auth')->group(function () {
    Route::post('/izrakstities', [SesijaController::class, 'destroy']);
    Route::get('/epasts/apstiprinat/{id}/{hash}', function (EmailVerificationRequest $request) {
        $request->fulfill();

        return redirect('/#/konts')->with('statuss', 'E-pasts apstiprināts!');
    })->middleware('signed')->name('verification.verify');

    Route::get('/api/progress', [ProgressController::class, 'show']);
    Route::put('/api/progress', [ProgressController::class, 'update']);
    Route::get('/api/me/premium', fn (Request $request) => $request->user()->proStatuss());

    Route::middleware('can:admins')->prefix('/api/admin')->group(function () {
        Route::get('/users', [AdminController::class, 'lietotaji']);
        Route::post('/grant-premium', [AdminController::class, 'pieskirt']);
        Route::post('/revoke-premium', [AdminController::class, 'nonemt']);
    });
});
