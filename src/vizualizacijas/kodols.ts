import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { asis, dot, likne, rnd, text } from '../simulacijas/zimet';

// Atoma kodols: Z protoni un N neitroni, masas skaitlis A = Z + N; saites enerģija uz nuklonu
// (Veiczekera formula) – vislielākā ap dzelzi, tāpēc smagos kodolus izdevīgi dalīt, vieglos – sintezēt.

const EL: Record<number, string> = {
  1: 'H',
  2: 'He',
  3: 'Li',
  6: 'C',
  7: 'N',
  8: 'O',
  26: 'Fe',
  29: 'Cu',
  56: 'Ba',
  36: 'Kr',
  82: 'Pb',
  92: 'U',
  94: 'Pu',
};
/** Saites enerģija uz vienu nuklonu, MeV (pusempīriskā formula). */
export const saite = (Z: number, A: number) => {
  if (A < 2) return 0;
  const N = A - Z;
  const B = 15.8 * A - 18.3 * A ** (2 / 3) - (0.714 * Z * (Z - 1)) / A ** (1 / 3) - (23.2 * (N - Z) ** 2) / A;
  return Math.max(0, B / A);
};
// pārbaude: dzelzs-56 ~8,8 MeV, urāns-238 ~7,6 MeV
console.assert(Math.abs(saite(26, 56) - 8.8) < 0.15 && Math.abs(saite(92, 238) - 7.6) < 0.15);

const sim: SimDef = {
  id: 'kodols',
  icon: '',
  title: 'Atoma kodols',
  desc: '',
  theory: '',
  isStatic: true,
  params: [
    { id: 'Z', label: 'Protoni Z', unit: '', min: 1, max: 94, step: 1, value: 26 },
    { id: 'N', label: 'Neitroni N', unit: '', min: 0, max: 150, step: 1, value: 30 },
  ],
  reset: () => ({}),
  step() {},
  draw(ctx, W, H, p, _st, c: Palette) {
    const A = p.Z + p.N;
    // kodols kā nukloni blīvā lodē
    const cx = 100,
      cy = H / 2;
    const R = 8 + 3.2 * Math.cbrt(A) * 3;
    const n = Math.min(A, 120);
    for (let i = 0; i < n; i++) {
      const r = R * Math.sqrt(rnd(i)),
        a = rnd(i + 500) * Math.PI * 2;
      dot(ctx, cx + r * Math.cos(a), cy + r * Math.sin(a), 5, i < (n * p.Z) / A ? '#ef4444' : '#94a3b8');
    }
    text(ctx, `${EL[p.Z] ?? 'Z=' + p.Z}-${A}`, cx, H - 14, c.text, 13, 'center');
    // saites enerģijas līkne ar punktu
    const uz = asis(ctx, 230, 24, W - 250, H - 60, 240, 0, 9.5, 'masas skaitlis A', 'E_saite/A, MeV', c);
    likne(
      ctx,
      Array.from({ length: 236 }, (_, i) => uz(i + 4, saite(Math.round((i + 4) / (2 + 0.0077 * (i + 4) ** (2 / 3))), i + 4))),
      c.border,
      1.5,
    );
    const e = saite(p.Z, A);
    dot(ctx, ...uz(A, e), 6, c.accent);
    text(ctx, `${fmt(+e.toFixed(2))} MeV uz nuklonu`, uz(A, e)[0] + 8, uz(A, e)[1] - 8, c.accent, 12);
    text(ctx, '← sintēze izdevīga', 240, H - 46, c.muted, 10);
    text(ctx, 'dalīšanās izdevīga →', W - 24, H - 46, c.muted, 10, 'right');
  },
  read: (p) => [
    ['Masas skaitlis A', String(p.Z + p.N)],
    ['Saites enerģija', `${fmt(+(saite(p.Z, p.Z + p.N) * (p.Z + p.N)).toFixed(0))} MeV`],
  ],
};
export default sim;
