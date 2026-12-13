import type { Palette, SimDef } from '../types';
import { dot, text } from '../simulacijas/zimet';

// Elektronu konfigurācija: elektroni aizpilda apakščaulas pēc enerģijas (1s 2s 2p 3s 3p 4s 3d 4p);
// Pauli princips – katrā orbitālē ne vairāk kā 2 elektroni ar pretējiem spiniem.

const EL = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr'.split(' ');
const APAKS: [string, number, number][] = [
  // nosaukums, čaula n, orbitāļu skaits
  ['1s', 1, 1],
  ['2s', 2, 1],
  ['2p', 2, 3],
  ['3s', 3, 1],
  ['3p', 3, 3],
  ['4s', 4, 1],
  ['3d', 3, 5],
  ['4p', 4, 3],
];
/** Elektronu skaits katrā apakščaulā (vienkāršā aizpildīšanas secība, bez Cr/Cu izņēmumiem). */
export const konfiguracija = (Z: number) => {
  let atl = Z;
  return APAKS.map(([nos, n, orb]) => {
    const k = Math.min(atl, orb * 2);
    atl -= k;
    return { nos, n, orb, k };
  });
};
const sup = (x: number) => String(x).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]);
// pārbaude: skābeklis 1s² 2s² 2p⁴
console.assert(
  konfiguracija(8)
    .filter((a) => a.k)
    .map((a) => a.nos + a.k)
    .join(' ') === '1s2 2s2 2p4',
);

const sim: SimDef = {
  id: 'caulas',
  icon: '',
  title: 'Elektronu konfigurācija',
  desc: '',
  theory: '',
  isStatic: true,
  params: [{ id: 'Z', label: 'Protonu skaits Z', unit: '', min: 1, max: 36, step: 1, value: 8 }],
  reset: () => ({}),
  step() {},
  draw(ctx, W, H, p, _st, c: Palette) {
    const k = konfiguracija(p.Z);
    // čaulas kā apļi ap kodolu
    const cx = 110,
      cy = H / 2 + 6;
    dot(ctx, cx, cy, 10, '#f59e0b');
    text(ctx, EL[p.Z - 1], cx, cy + 4, '#000', 11, 'center');
    for (let n = 1; n <= 4; n++) {
      const sk = k.filter((a) => a.n === n).reduce((s, a) => s + a.k, 0);
      if (!sk) continue;
      ctx.strokeStyle = c.border;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, 18 + n * 20, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < sk; i++) {
        const a = (i / sk) * Math.PI * 2 - Math.PI / 2;
        dot(ctx, cx + (18 + n * 20) * Math.cos(a), cy + (18 + n * 20) * Math.sin(a), 3.5, c.accent);
      }
    }
    // orbitāļu rūtiņas ar spiniem
    let y = 30;
    const x0 = 240;
    for (const a of k) {
      if (!a.k && a.nos !== '1s') continue;
      text(ctx, a.nos, x0, y + 15, c.text, 13);
      for (let o = 0; o < a.orb; o++) {
        const bx = x0 + 34 + o * 30;
        ctx.strokeStyle = c.border;
        ctx.strokeRect(bx, y, 26, 22);
        // Hunda likums: vispirms pa vienam katrā orbitālē, tad pāros
        const ee = (o < a.k ? 1 : 0) + (o + a.orb < a.k ? 1 : 0);
        if (ee >= 1) text(ctx, '↑', bx + (ee === 2 ? 8 : 13), y + 17, c.accent, 14, 'center');
        if (ee === 2) text(ctx, '↓', bx + 18, y + 17, c.bad, 14, 'center');
      }
      y += 27;
    }
    const pieraksts = k
      .filter((a) => a.k)
      .map((a) => a.nos + sup(a.k))
      .join(' ');
    text(ctx, `${EL[p.Z - 1]} (Z = ${p.Z}): ${pieraksts}`, 16, 20, c.text, 13);
  },
  read: (p) => [
    [
      'Konfigurācija',
      konfiguracija(p.Z)
        .filter((a) => a.k)
        .map((a) => a.nos + sup(a.k))
        .join(' '),
    ],
  ],
};
export default sim;
