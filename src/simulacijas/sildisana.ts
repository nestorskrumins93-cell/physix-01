import { icon } from '../core/icons';
import { fmt } from '../core/store';
import type { Palette, SimDef, SimEqFn } from '../types';
import { asis, line, likne, text } from './zimet';

// Sildīšanas līkne: vielu silda ar nemainīgu jaudu, temperatūra aug, kušanas un vārīšanās laikā paliek nemainīga.

type Posms = { nos: string; c?: number; q?: number; T0: number; T1: number; stav: 0 | 1 | 2 }; // stāvoklis: 0 ciets, 1 šķidrs, 2 gāze
type Viela = { nos: string; krasas: string[]; posmi: Posms[] };

const VIELAS: Record<string, Viela> = {
  udens: {
    nos: 'ūdens',
    krasas: ['#bfe3ff', '#3b82f6', 'rgba(200,205,215,0.55)'],
    posmi: [
      { nos: 'ledus sildīšana', c: 2100, T0: -50, T1: 0, stav: 0 },
      { nos: 'kušana', q: 334000, T0: 0, T1: 0, stav: 0 },
      { nos: 'ūdens sildīšana', c: 4200, T0: 0, T1: 100, stav: 1 },
      { nos: 'vārīšanās', q: 2260000, T0: 100, T1: 100, stav: 1 },
      { nos: 'tvaika sildīšana', c: 2000, T0: 100, T1: 130, stav: 2 },
    ],
  },
  svins: {
    nos: 'svins',
    krasas: ['#8b93a1', '#c9d1dc', 'rgba(200,205,215,0.55)'],
    posmi: [
      { nos: 'cieta svina sildīšana', c: 130, T0: -50, T1: 327, stav: 0 },
      { nos: 'kušana', q: 25000, T0: 327, T1: 327, stav: 0 },
      { nos: 'šķidra svina sildīšana', c: 140, T0: 327, T1: 500, stav: 1 },
    ],
  },
  stikls: {
    nos: 'stikls (amorfs)',
    krasas: ['#9fd8d0', '#ff9a3c', 'rgba(200,205,215,0.55)'],
    posmi: [
      { nos: 'cieta stikla sildīšana', c: 840, T0: -50, T1: 600, stav: 0 },
      { nos: 'mīkstināšanās (bez kušanas temperatūras)', c: 840, T0: 600, T1: 1200, stav: 1 },
    ],
  },
};

/** Posmi no sākuma temperatūras, katram – patērētais siltums Q. */
function profils(p: any) {
  const v = VIELAS[p.viela];
  const t0 = Math.min(Math.max(p.t0, v.posmi[0].T0), v.posmi[v.posmi.length - 1].T1 - 1);
  const posmi = v.posmi
    .filter((s) => s.T1 > t0 || (s.q && s.T0 >= t0))
    .map((s) => {
      const no = Math.max(s.T0, t0);
      return { ...s, T0: no, Q: s.c ? s.c * p.m * (s.T1 - no) : s.q! * p.m };
    });
  return { v, posmi, Qkop: posmi.reduce((a, s) => a + s.Q, 0) };
}

/** Temperatūra un posms pēc saņemtā siltuma Q. */
function stavoklis(p: any, Q: number) {
  const { posmi } = profils(p);
  for (const s of posmi) {
    if (Q <= s.Q) return { s, T: s.T0 + (s.T1 - s.T0) * (Q / s.Q), dala: Q / s.Q };
    Q -= s.Q;
  }
  const s = posmi[posmi.length - 1];
  return { s, T: s.T1, dala: 1 };
}

const sim: SimDef<{ Q: number }> = {
  id: 'sildisana',
  icon: icon('progress', 24),
  title: 'Sildīšanas līkne',
  desc: 'Sildi ledu, svinu vai stiklu ar nemainīgu jaudu un vēro, kā mainās temperatūra un agregātstāvoklis.',
  theory: 'Q = c·m·Δt · Q = λ·m · Q = L·m · Q = P·t',
  free: true,
  bezLaika: true,
  params: [
    {
      id: 'viela',
      type: 'select',
      label: 'Viela',
      options: [
        ['udens', 'Ledus → ūdens → tvaiks'],
        ['svins', 'Svins (kristālisks)'],
        ['stikls', 'Stikls (amorfs)'],
      ],
      value: 'udens',
    },
    { id: 'm', label: 'Masa m', unit: 'kg', min: 0.01, max: 100, step: 0.1, value: 1 },
    { id: 'P', label: 'Sildītāja jauda P', unit: 'W', min: 10, max: 100000, step: 100, value: 2000 },
    { id: 't0', label: 'Sākuma temperatūra', unit: '°C', min: -50, max: 1000, step: 1, value: -20 },
  ],
  reset: () => ({ Q: 0 }),
  step(st, p, dt) {
    // visa līkne izskrien ~15 sekundēs neatkarīgi no jaudas
    st.Q = Math.min(profils(p).Qkop, st.Q + (profils(p).Qkop * dt) / 15);
  },
  isIdle: (st, p) => st.Q >= profils(p).Qkop,
  draw(ctx, W, H, p, st, c: Palette) {
    const { v, posmi, Qkop } = profils(p);
    const { s, T, dala } = stavoklis(p, st.Q);
    // trauks ar vielu
    const bx = 20,
      by = 40,
      bw = 110,
      bh = 170;
    ctx.strokeStyle = c.text;
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, bw, bh);
    const kus = s.q !== undefined;
    const augsta = bh * 0.55;
    ctx.fillStyle = v.krasas[s.stav];
    if (s.stav === 0 && !kus)
      for (let i = 0; i < 6; i++) ctx.fillRect(bx + 10 + (i % 3) * 32, by + bh - 34 - Math.floor(i / 3) * 30, 26, 26);
    else ctx.fillRect(bx + 2, by + bh - augsta, bw - 4, augsta - 2);
    if (kus) {
      // pāreja: daļa jau nākamajā stāvoklī
      ctx.fillStyle = v.krasas[s.stav + 1];
      ctx.fillRect(bx + 2, by + bh - augsta * dala, bw - 4, augsta * dala - 2);
    }
    if (s.stav === 2 || (kus && s.stav === 1))
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = v.krasas[2];
        ctx.beginPath();
        ctx.arc(bx + 15 + ((i * 37) % 90), by + 20 + ((i * 53 + st.Q / 4000) % 60), 7, 0, Math.PI * 2);
        ctx.fill();
      }
    line(ctx, bx - 4, by + bh + 8, bx + bw + 4, by + bh + 8, c.bad, 4);
    text(ctx, `${fmt(Math.round(T))} °C`, bx + bw / 2, by - 12, c.text, 16, 'center');
    text(ctx, s.nos, bx + bw / 2, H - 6, c.muted, 11, 'center');
    // grafiks t(τ)
    const tMin = posmi[0].T0,
      tMax = posmi[posmi.length - 1].T1;
    const uz = asis(ctx, 180, 24, W - 200, H - 60, Qkop / p.P, tMin, tMax, 'laiks t, s', 'T, °C', c);
    let Q = 0;
    const pts: [number, number][] = [uz(0, posmi[0].T0)];
    for (const x of posmi) {
      if (Q + x.Q > st.Q) {
        pts.push(uz(st.Q / p.P, T));
        break;
      }
      Q += x.Q;
      pts.push(uz(Q / p.P, x.T1));
    }
    likne(ctx, pts, c.bad);
    for (const t of [tMin, tMax, ...posmi.filter((x) => x.q).map((x) => x.T0)]) {
      const [, y] = uz(0, t);
      text(ctx, fmt(t), 176, y + 4, c.muted, 10, 'right');
    }
  },
  read(p, st) {
    const { s, T } = stavoklis(p, st.Q);
    return [
      ['Temperatūra', `${fmt(+T.toFixed(1))} °C`],
      ['Notiek', s.nos],
      ['Saņemtais siltums Q', `${fmt(Math.round(st.Q / 100) / 10)} kJ`],
      ['Laiks t', `${fmt(Math.round(st.Q / p.P))} s`],
    ];
  },
};
export default sim;

export const formulas: SimEqFn = (p) =>
  profils(p).posmi.map((s) => [
    s.nos[0].toUpperCase() + s.nos.slice(1),
    s.c ? 'Q = c·m·Δt' : s.T0 > 50 && p.viela === 'udens' ? 'Q = L·m' : 'Q = λ·m',
    s.c
      ? `Q = ${fmt(s.c)} · ${fmt(p.m)} · ${fmt(s.T1 - s.T0)} = ${fmt(Math.round(s.Q / 100) / 10)} kJ`
      : `Q = ${fmt(s.q!)} · ${fmt(p.m)} = ${fmt(Math.round(s.Q / 100) / 10)} kJ`,
  ]);
