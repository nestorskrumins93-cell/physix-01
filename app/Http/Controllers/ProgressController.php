<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

// lietotāja progresa glabāšana mākonī (apvienošana notiek pārlūkā, 07c-konts.js)
class ProgressController extends Controller
{
    private const MAKS_IZMERS = 200_000; // baiti

    public function show(Request $request): JsonResponse
    {
        return response()->json(['dati' => $request->user()->progress?->dati ?? new \stdClass]);
    }

    public function update(Request $request): Response
    {
        abort_if(strlen($request->getContent()) > self::MAKS_IZMERS, 413, 'Progress ir pārāk liels.');

        // dekodējam paši, lai {} paliktu objekts (Laravel ievade to pārvērstu par [])
        $ievade = json_decode($request->getContent());
        abort_unless(is_object($ievade) && isset($ievade->dati) && is_object($ievade->dati), 422, 'Nederīgi dati.');

        $request->user()->progress()->updateOrCreate([], ['dati' => $ievade->dati]);

        return response()->noContent();
    }
}
