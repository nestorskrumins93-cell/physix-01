import { icon } from '../core/icons';
import { fmt } from '../core/store';
import type { Palette, SimDef, SimEqFn } from '../types';
import { asis, dot, likne, text, rnd } from './zimet';

// Vienatomu ideāla gāze cilindrā ar virzuli: izoprocesi, p–V diagramma un pirmais termodinamikas likums Q = ΔU + A.

const R = 8.31;
const GAMMA = 5 / 3;

/** Stāvoklis procesa daļā s (0 – sākums, 1 – beigas). V litros, p kPa, T kelvinos. */
function stavoklis(p: any, s: number) {
  const p1 = (p.nu * R * p.T1) / (p.V1 / 1000) / 1000;
  const V2 = p.proc === 'izohor' ? p.V1 : p.V2;
  const V = p.V1 + (V2 - p.V1) * s;
  switch (p.proc) {
    case 'izoterm':
      return { V, p: (p1 * p.V1) / V, T: p.T1 };
    case 'izobar':
      return { V, p: p1, T: (p.T1 * V) / p.V1 };
    case 'izohor': {
      const T = p.T1 + (p.T2 - p.T1) * s;
      return { V, p: (p1 * T) / p.T1, T };
    }
    default:
      return { V, p: p1 * (p.V1 / V) ** GAMMA, T: p.T1 * (p.V1 / V) ** (GAMMA - 1) };
  }
}

/** Darbs, iekšējās enerģijas izmaiņa un siltums (J) visam procesam. */
export function bilance(p: any) {
  const a = stavoklis(p, 0),
    b = stavoklis(p, 1);
  const dU = 1.5 * p.nu * R * (b.T - a.T);
  const A =
    p.proc === 'izoterm'
      ? p.nu * R * p.T1 * Math.log(b.V / a.V)
      : p.proc === 'izobar'
        ? a.p * 1000 * ((b.V - a.V) / 1000)
        : p.proc === 'izohor'
          ? 0
          : -dU;
  return { a, b, dU, A, Q: dU + A };
}
// pārbaude: izobāriski 1 mol 300 K no 10 L līdz 20 L → A = νRΔT = 8,31·300 J
console.assert(Math.abs(bilance({ proc: 'izobar', nu: 1, T1: 300, V1: 10, V2: 20, T2: 300 }).A - 2493) < 1);

const kJ = (x: number) => `${fmt(Math.round(x))} J`;

const sim: SimDef<{ s: number; t: number }> = {
  id: 'gaze-cilindra',
  icon: icon('thermodynamics', 24),
  title: 'Gāze cilindrā: p–V diagramma',
  desc: 'Izvēlies procesu un vēro virzuli, p–V līkni un siltuma bilanci Q = ΔU + A. Laukums zem līknes ir gāzes darbs.',
  theory: 'Q = ΔU + A · A = p·ΔV · ΔU = (3/2)·ν·R·ΔT',
  free: true,
  bezLaika: true,
  params: [
    {
      id: 'proc',
      type: 'select',
      label: 'Process',
      options: [
        ['izoterm', 'Izotermisks (T = const)'],
        ['izobar', 'Izobārisks (p = const)'],
        ['izohor', 'Izohorisks (V = const)'],
        ['adiabat', 'Adiabātisks (Q = 0)'],
      ],
      value: 'izobar',
    },
    { id: 'nu', label: 'Vielas daudzums ν', unit: 'mol', min: 0.01, max: 100, step: 0.1, value: 1 },
    { id: 'T1', label: 'Sākuma temperatūra T₁', unit: 'K', min: 10, max: 5000, step: 10, value: 300 },
    { id: 'V1', label: 'Sākuma tilpums V₁', unit: 'L', min: 0.1, max: 1000, step: 1, value: 10 },
    { id: 'V2', label: 'Beigu tilpums V₂', unit: 'L', min: 0.1, max: 1000, step: 1, value: 20 },
    { id: 'T2', label: 'Beigu temperatūra T₂ (izohoriskam)', unit: 'K', min: 10, max: 5000, step: 10, value: 600 },
  ],
  reset: () => ({ s: 0, t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
    st.s = Math.min(1, st.t / 4);
  },
  isIdle: (st) => st.s >= 1,
  draw(ctx, W, H, p, st, c: Palette) {
    const { a, b } = bilance(p);
    const nu = stavoklis(p, st.s);
    const Vmax = Math.max(a.V, b.V);
    // cilindrs ar virzuli
    const cx = 20,
      cy = 40,
      cw = 150,
      ch = 150;
    const augst = ch * (nu.V / Vmax) * 0.9;
    ctx.fillStyle = 'rgba(59,130,246,0.18)';
    ctx.fillRect(cx, cy + ch - augst, cw, augst);
    ctx.strokeStyle = c.text;
    ctx.lineWidth = 2;
    ctx.strokeRect(cx, cy, cw, ch);
    ctx.fillStyle = c.muted;
    ctx.fillRect(cx - 2, cy + ch - augst - 10, cw + 4, 10);
    const trice = Math.sqrt(nu.T / 300) * 3;
    for (let i = 0; i < 30; i++) {
      const fx = rnd(i) * (cw - 12) + 6,
        fy = rnd(i + 99) * (augst - 12) + 6;
      dot(ctx, cx + fx + trice * Math.sin(st.t * 17 + i), cy + ch - fy + trice * Math.cos(st.t * 13 + i * 2), 3, c.accent);
    }
    text(ctx, `T = ${fmt(Math.round(nu.T))} K`, cx + cw / 2, cy + ch + 22, c.text, 13, 'center');
    // p–V diagramma ar laukumu zem līknes
    const pts = Array.from({ length: 41 }, (_, i) => stavoklis(p, (i / 40) * st.s));
    const visi = Array.from({ length: 41 }, (_, i) => stavoklis(p, i / 40));
    const pMax = Math.max(...visi.map((x) => x.p)) * 1.15;
    const uz = asis(ctx, 230, 24, W - 250, H - 60, Vmax * 1.15, 0, pMax, 'V, L', 'p, kPa', c);
    ctx.fillStyle = 'rgba(251,191,36,0.25)';
    ctx.beginPath();
    ctx.moveTo(...uz(a.V, 0));
    pts.forEach((x) => ctx.lineTo(...uz(x.V, x.p)));
    ctx.lineTo(...uz(nu.V, 0));
    ctx.fill();
    likne(
      ctx,
      visi.map((x) => uz(x.V, x.p)),
      c.muted,
      1,
    );
    likne(
      ctx,
      pts.map((x) => uz(x.V, x.p)),
      c.bad,
    );
    dot(ctx, ...uz(a.V, a.p), 4, c.text);
    dot(ctx, ...uz(nu.V, nu.p), 5, c.bad);
    text(ctx, '1', uz(a.V, a.p)[0] - 10, uz(a.V, a.p)[1] - 6, c.text, 12);
    text(ctx, '2', uz(b.V, b.p)[0] + 6, uz(b.V, b.p)[1] - 6, c.text, 12);
    text(ctx, 'iekrāsotais laukums = darbs A', W - 20, 40, c.warn, 11, 'right');
  },
  read(p, st) {
    const x = stavoklis(p, st.s),
      { dU, A, Q } = bilance(p);
    return [
      ['Spiediens p', `${fmt(+x.p.toPrecision(4))} kPa`],
      ['Tilpums V', `${fmt(+x.V.toPrecision(4))} L`],
      ['Gāzes darbs A', kJ(A)],
      ['Iekšējās enerģijas izmaiņa ΔU', kJ(dU)],
      ['Saņemtais siltums Q', kJ(Q)],
    ];
  },
};
export default sim;

export const formulas: SimEqFn = (p) => {
  const { a, b, dU, A, Q } = bilance(p);
  const darbs: Record<string, [string, string]> = {
    izoterm: ['A = ν·R·T·ln(V₂/V₁)', `A = ${fmt(p.nu)} · 8,31 · ${fmt(p.T1)} · ln(${fmt(+b.V.toPrecision(4))}/${fmt(a.V)}) = ${kJ(A)}`],
    izobar: ['A = p·(V₂ − V₁)', `A = ${fmt(+(a.p * 1000).toPrecision(4))} Pa · ${fmt((b.V - a.V) / 1000)} m³ = ${kJ(A)}`],
    izohor: ['A = 0 (tilpums nemainās)', 'A = 0 J'],
    adiabat: ['A = −ΔU (Q = 0)', `A = ${kJ(A)}`],
  };
  return [
    [
      'Stāvokļa vienādojums',
      'p = ν·R·T / V',
      `p₁ = ${fmt(p.nu)} · 8,31 · ${fmt(p.T1)} / ${fmt(p.V1 / 1000)} = ${fmt(+(a.p * 1000).toPrecision(4))} Pa`,
    ],
    ['Gāzes darbs', ...darbs[p.proc]],
    [
      'Iekšējā enerģija',
      'ΔU = (3/2)·ν·R·(T₂ − T₁)',
      `ΔU = 1,5 · ${fmt(p.nu)} · 8,31 · (${fmt(Math.round(b.T))} − ${fmt(p.T1)}) = ${kJ(dU)}`,
    ],
    ['Pirmais likums', 'Q = ΔU + A', `Q = ${kJ(dU)} + ${kJ(A)} = ${kJ(Q)}`],
  ];
};
