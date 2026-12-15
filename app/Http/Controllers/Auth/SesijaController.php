<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

// pieteikšanās un izrakstīšanās
class SesijaController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $dati = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (! Auth::attempt($dati, remember: true)) {
            throw ValidationException::withMessages(['email' => 'Nepareizs e-pasts vai parole.']);
        }

        $request->session()->regenerate();

        return response()->json(['epasts' => $request->user()->email]);
    }

    public function destroy(Request $request): Response
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->noContent();
    }
}
