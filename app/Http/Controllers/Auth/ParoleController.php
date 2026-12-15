<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password as ParolesNoteikumi;
use Illuminate\View\View;

// "aizmirsu paroli": saite uz e-pastu -> forma -> jauna parole
class ParoleController extends Controller
{
    public function sutitSaiti(Request $request): JsonResponse
    {
        $request->validate(['email' => ['required', 'email']]);
        Password::sendResetLink($request->only('email'));

        // vienāda atbilde vienmēr, lai nevar uzzināt, kuri e-pasti ir reģistrēti
        return response()->json(['zinojums' => 'Ja šāds konts pastāv, uz e-pastu atnāks saite paroles maiņai.']);
    }

    public function forma(Request $request, string $token): View
    {
        return view('parole-atjaunot', ['token' => $token, 'epasts' => $request->query('email')]);
    }

    public function atjaunot(Request $request): RedirectResponse
    {
        $request->validate([
            'token' => ['required'],
            'email' => ['required', 'email'],
            'password' => ['required', 'confirmed', ParolesNoteikumi::min(8)],
        ]);

        $statuss = Password::reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function (User $lietotajs, string $parole) {
                $lietotajs->forceFill(['password' => $parole, 'remember_token' => Str::random(60)])->save();
            }
        );

        return $statuss === Password::PASSWORD_RESET
            ? redirect('/#/konts')->with('statuss', 'Parole nomainīta. Piesakies ar jauno paroli.')
            : back()->withInput($request->only('email'))->withErrors(['email' => 'Saite ir nederīga vai novecojusi.']);
    }
}
