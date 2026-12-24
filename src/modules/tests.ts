import { createRng, hashStr, parseNum, store } from '../core/store';
import type { NumQuestion } from '../types';

const ri = (r: () => number, a: number, b: number): number => a + Math.floor(r() * (b - a + 1));

const num = (q: string, answer: number, unit: string, explain: string): NumQuestion => ({ type: 'num', q, answer, unit, explain });

const gens: Record<string, (r: () => number) => NumQuestion> = {
  speed(r) {
    const v = ri(r, 2, 25);
    const t = ri(r, 2, 12);
    const s = v * t;
    if (r() < 0.5) {
      return num(
        `Skolēns noskrien ${s} m ${t} s laikā ar nemainīgu ātrumu. Cik liels ir ātrums? (m/s)`,
        v, 'm/s', `v = s / t = ${s} / ${t} = ${v} m/s`
      );
    }
    return num(
      `Velosipēdists brauc ar ātrumu ${v} m/s ${t} s. Cik liels ceļš nobraukts? (m)`,
      s, 'm', `s = v · t = ${v} · ${t} = ${s} m`
    );
  },
  force(r) {
    const m = ri(r, 2, 20);
    const a = ri(r, 1, 9);
    return num(
      `Ķermeņa masa ir ${m} kg, tā paātrinājums — ${a} m/s². Cik liels spēks darbojas? (N)`,
      m * a, 'N', `F = m · a = ${m} · ${a} = ${m * a} N`
    );
  },
  work(r) {
    const F = ri(r, 5, 50);
    const s = ri(r, 2, 20);
    return num(
      `Ķermeni ar spēku ${F} N pārvieto ${s} m garumā spēka virzienā. Cik liels darbs veikts? (J)`,
      F * s, 'J', `A = F · s = ${F} · ${s} = ${F * s} J`
    );
  },
  power(r) {
    const P = ri(r, 20, 200);
    const t = ri(r, 2, 10);
    return num(
      `Darbs ${P * t} J veikts ${t} s laikā. Cik liela ir jauda? (W)`,
      P, 'W', `P = A / t = ${P * t} / ${t} = ${P} W`
    );
  },
  ek(r) {
    const v = ri(r, 2, 10);
    const m = 2 * ri(r, 1, 10);
    return num(
      `Ķermeņa masa ir ${m} kg, ātrums — ${v} m/s. Cik liela ir kinētiskā enerģija? (J)`,
      (m * v * v) / 2, 'J', `E = m · v² / 2 = ${m} · ${v}² / 2 = ${(m * v * v) / 2} J`
    );
  },
  ohm(r) {
    const R = ri(r, 2, 20);
    const I = ri(r, 1, 6);
    return num(
      `Spriegums vadītāja galos ir ${R * I} V, pretestība — ${R} Ω. Cik liela ir strāva? (A)`,
      I, 'A', `I = U / R = ${R * I} / ${R} = ${I} A`
    );
  },
};

export const tasks = {
  daily(): NumQuestion {
    const r = createRng(hashStr(store.dayKey()));
    const visi = Object.values(gens);
    return visi[Math.floor(r() * visi.length)](r);
  },
  check(q: { answer: number }, given: string): { ok: boolean; bad?: boolean; x?: number } {
    const x = parseNum(given);
    if (isNaN(x)) return { ok: false, bad: true };
    return { ok: Math.abs(x - q.answer) <= Math.max(Math.abs(q.answer) * 0.01, 1e-9), x };
  },
  hint(q: { answer: number }, x?: number): string {
    const a = q.answer;
    if (x === undefined || !isFinite(x) || a === 0) return '';
    const rt = x / a;
    if (Math.abs(rt - 1000) < 1 || Math.abs(rt - 0.001) < 1e-6) {
      return 'Atbilde atšķiras 1000 reizes — pārbaudi mērvienību pārrēķinu (k = 1000).';
    }
    if (Math.abs(rt - 100) < 0.5 || Math.abs(rt - 0.01) < 1e-4) {
      return 'Atbilde atšķiras 100 reizes — pārbaudi cm ↔ m pārrēķinu.';
    }
    if (Math.abs(rt - 3.6) < 0.01 || Math.abs(rt - 1 / 3.6) < 0.01) {
      return 'Pārbaudi, vai pareizi pārvērsi km/h un m/s (dala vai reizina ar 3,6).';
    }
    if (Math.abs(rt - 2) < 0.01 || Math.abs(rt - 0.5) < 0.01) {
      return 'Atbilde atšķiras 2 reizes — vai neaizmirsi dalīt ar 2 (vai nepievienoji to lieki)?';
    }
    if (Math.abs(rt - 1 / a / a) < 1e-9 || Math.abs(x - 1 / a) < 1e-6 * Math.max(1, 1 / a)) {
      return 'Šķiet, tu apgriezi attiecību (dalīji otrādi). Pārbaudi, kurš lielums jādala ar kuru.';
    }
    return 'Pamēģini vēlreiz: pieraksti formulu, ievieto skaitļus un pārbaudi mērvienības.';
  },
};
