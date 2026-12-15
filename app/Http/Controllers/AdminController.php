<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

// #/admin: lietotāju saraksts un Physix Pro piešķiršana (atbildes formāts kā vecajā /api/admin/*)
class AdminController extends Controller
{
    public function lietotaji(): JsonResponse
    {
        $lietotaji = User::orderByDesc('premium')->orderBy('email')->get()->map(fn (User $u) => [
            'id' => $u->id,
            'email' => $u->email,
            'createdAt' => $u->created_at?->toIso8601String(),
            ...$u->proStatuss(),
            'source' => $u->stripe_klients ? 'stripe' : null,
            'stripeLinked' => (bool) $u->stripe_klients,
        ]);

        return response()->json(['users' => $lietotaji]);
    }

    public function pieskirt(Request $request): JsonResponse
    {
        $dati = $request->validate([
            'email' => ['required', 'email'],
            'months' => ['sometimes', 'integer', 'between:1,24'],
        ]);
        $lietotajs = $this->atrast($dati['email']);
        $lietotajs->pieskirtPro($dati['months'] ?? 1);

        return response()->json(['ok' => true, 'email' => $lietotajs->email, 'expiresAt' => $lietotajs->premium_lidz->toIso8601String()]);
    }

    public function nonemt(Request $request): JsonResponse
    {
        $lietotajs = $this->atrast($request->validate(['email' => ['required', 'email']])['email']);
        $lietotajs->nonemtPro();

        return response()->json(['ok' => true, 'email' => $lietotajs->email]);
    }

    private function atrast(string $epasts): User
    {
        $lietotajs = User::whereRaw('lower(email) = ?', [strtolower(trim($epasts))])->first();
        abort_unless($lietotajs, 404, "Lietotājs ar e-pastu $epasts vēl nav reģistrējies.");

        return $lietotajs;
    }
}
