<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rules\Password;

class RegistracijaController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $dati = $request->validate([
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', Password::min(8)],
        ]);

        $lietotajs = User::create($dati);
        event(new Registered($lietotajs));

        Auth::login($lietotajs, remember: true);
        $request->session()->regenerate();

        return response()->json(['epasts' => $lietotajs->email], 201);
    }
}
