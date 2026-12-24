import { icon } from '../core/icons';
import { fmt } from '../core/store';
import type { Palette, SimDef, SimEqFn } from '../types';
import { asis, likne, text } from './zimet';

// Siltuma bilance: karsts ķermenis kalorimetrā ar aukstu ūdeni, abi nonāk pie kopējas temperatūras.

const C: Record<string, [string, number]> = {
  udens: ['Karsts ūdens', 4200],
  alumins: ['Alumīnija klucis', 920],
  dzelzs: ['Dzelzs klucis', 460],
  vars: ['Vara klucis', 400],
};

export const kopeja = (p: any) => {
  const c1 = C[p.viela][1];
  return (c1 * p.m1 * p.t1 + 4200 * p.m2 * p.t2) / (c1 * p.m1 + 4200 * p.m2);
};
// pārbaude: 1 kg 80 °C ūdens + 1 kg 20 °C ūdens → 50 °C
console.assert(Math.abs(kopeja({ viela: 'udens', m1: 1, t1: 80, m2: 1, t2: 20 }) - 50) < 1e-9);

const TAU = 2.5; // cik ātri temperatūras izlīdzinās animācijā (s)
const temp = (p: any, t: number) => {
  const tk = kopeja(p),
    k = Math.exp(-t / TAU);
  return [tk + (p.t1 - tk) * k, tk + (p.t2 - tk) * k];
};

const sim: SimDef<{ t: number }> = {
  id: 'bilance',
  icon: icon('energy', 24),
  title: 'Siltuma bilance',
  desc: 'Ievieto karstu ķermeni aukstā ūdenī un vēro, kā temperatūras izlīdzinās: atdotais siltums = saņemtajam.',
  theory: 'Q atdotais = Q saņemtais · c₁m₁(t₁ − t) = c₂m₂(t − t₂)',
  free: true,
  bezLaika: true,
  params: [
    { id: 'viela', type: 'select', label: 'Karstais ķermenis', options: Object.entries(C).map(([k, v]) => [k, v[0]]), value: 'udens' },
    { id: 'm1', label: 'Karstā ķermeņa masa m₁', unit: 'kg', min: 0.01, max: 100, step: 0.1, value: 1 },
    { id: 't1', label: 'Karstā ķermeņa temperatūra t₁', unit: '°C', min: 0, max: 1000, step: 1, value: 80 },
    { id: 'm2', label: 'Aukstā ūdens masa m₂', unit: 'kg', min: 0.01, max: 100, step: 0.1, value: 1 },
    { id: 't2', label: 'Aukstā ūdens temperatūra t₂', unit: '°C', min: 0, max: 100, step: 1, value: 20 },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  isIdle: (st) => st.t > TAU * 6,
  draw(ctx, W, H, p, st, c: Palette) {
    const [T1, T2] = temp(p, st.t);
    // kalorimetrs
    ctx.strokeStyle = c.text;
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 50, 130, 150);
    ctx.fillStyle = 'rgba(59,130,246,0.55)';
    ctx.fillRect(22, 90, 126, 108);
    ctx.fillStyle = p.viela === 'udens' ? 'rgba(239,68,68,0.55)' : c.muted;
    if (p.viela === 'udens') ctx.fillRect(22, 90 - 30 * Math.max(0, 1 - st.t), 126, 30 * Math.max(0, 1 - st.t) + 1);
    else ctx.fillRect(65, 140, 40, 40);
    text(ctx, 'Kalorimetrs', 85, 222, c.muted, 11, 'center');
    // grafiks
    const tMin = Math.min(p.t1, p.t2),
      tMax = Math.max(p.t1, p.t2);
    const uz = asis(ctx, 200, 24, W - 220, H - 60, TAU * 6, tMin - 1, tMax + 1, 'laiks, s', 't, °C', c);
    const lidz = Math.min(st.t, TAU * 6);
    const n = Array.from({ length: 60 }, (_, i) => (lidz * i) / 59);
    likne(
      ctx,
      n.map((t) => uz(t, temp(p, t)[0])),
      c.bad,
    );
    likne(
      ctx,
      n.map((t) => uz(t, temp(p, t)[1])),
      c.accent,
    );
    text(ctx, `${fmt(+T1.toFixed(1))} °C`, 206, uz(0, p.t1)[1] + (p.t1 > p.t2 ? 14 : -6), c.bad, 12);
    text(ctx, `${fmt(+T2.toFixed(1))} °C`, 206, uz(0, p.t2)[1] + (p.t2 > p.t1 ? 14 : -6), c.accent, 12);
  },
  read(p, st) {
    const t = kopeja(p);
    const [T1, T2] = temp(p, st.t);
    return [
      ['Karstā ķermeņa t', `${fmt(+T1.toFixed(1))} °C`],
      ['Ūdens t', `${fmt(+T2.toFixed(1))} °C`],
      ['Kopējā temperatūra', `${fmt(+t.toFixed(1))} °C`],
      ['Atdotais = saņemtais Q', `${fmt(Math.round((C[p.viela][1] * p.m1 * Math.abs(p.t1 - t)) / 100) / 10)} kJ`],
    ];
  },
};
export default sim;

export const formulas: SimEqFn = (p) => {
  const c1 = C[p.viela][1],
    t = kopeja(p);
  return [
    [
      'Kopējā temperatūra',
      't = (c₁m₁t₁ + c₂m₂t₂) / (c₁m₁ + c₂m₂)',
      `t = (${c1}·${fmt(p.m1)}·${fmt(p.t1)} + 4200·${fmt(p.m2)}·${fmt(p.t2)}) / (${c1}·${fmt(p.m1)} + 4200·${fmt(p.m2)}) = ${fmt(+t.toFixed(1))} °C`,
    ],
    [
      'Karstais atdod',
      'Q₁ = c₁m₁(t₁ − t)',
      `Q₁ = ${c1} · ${fmt(p.m1)} · ${fmt(+(p.t1 - t).toFixed(1))} = ${fmt(Math.round(c1 * p.m1 * (p.t1 - t)))} J`,
    ],
    [
      'Aukstais saņem',
      'Q₂ = c₂m₂(t − t₂)',
      `Q₂ = 4200 · ${fmt(p.m2)} · ${fmt(+(t - p.t2).toFixed(1))} = ${fmt(Math.round(4200 * p.m2 * (t - p.t2)))} J`,
    ],
  ];
};
