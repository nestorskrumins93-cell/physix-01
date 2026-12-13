import type { Palette, SimDef } from '../types';
import { line, text } from '../simulacijas/zimet';

// Dispersija: stikla laušanas koeficients atkarīgs no viļņa garuma, tāpēc prizma sadala balto gaismu spektrā
// (violetā lūst visvairāk, sarkanā – vismazāk).

const KRASAS: [string, number, string][] = [
  // krāsa, λ nm, attēlojums
  ['sarkana', 700, '#ef4444'],
  ['oranža', 620, '#f97316'],
  ['dzeltena', 580, '#facc15'],
  ['zaļa', 530, '#22c55e'],
  ['zila', 470, '#3b82f6'],
  ['indigo', 440, '#6366f1'],
  ['violeta', 400, '#a855f7'],
];
const nStikla = (nm: number) => 1.5 + 4200 / (nm * nm); // Košī formula (aptuveni)

const sim: SimDef = {
  id: 'prizma',
  icon: '',
  title: 'Dispersija',
  desc: '',
  theory: '',
  isStatic: true,
  params: [
    {
      id: 'gaisma',
      type: 'select',
      label: 'Gaisma',
      options: [['balta', 'Balta'], ...KRASAS.map(([k]) => [k, k[0].toUpperCase() + k.slice(1)] as [string, string])],
      value: 'balta',
    },
  ],
  reset: () => ({}),
  step() {},
  draw(ctx, W, H, p, _st, c: Palette) {
    const cx = W * 0.42,
      cy = H / 2 + 20,
      s = 140;
    const A: [number, number] = [cx, cy - s * 0.7],
      B: [number, number] = [cx - s / 2, cy + s * 0.3],
      C: [number, number] = [cx + s / 2, cy + s * 0.3];
    ctx.fillStyle = 'rgba(147,197,253,0.18)';
    ctx.strokeStyle = c.text;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(...A);
    ctx.lineTo(...B);
    ctx.lineTo(...C);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // ieejas punkts uz kreisās malas
    const ie: [number, number] = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    line(ctx, 20, ie[1] + 30, ...ie, '#f8fafc', 3);
    const krasas = p.gaisma === 'balta' ? KRASAS : KRASAS.filter(([k]) => k === p.gaisma);
    for (const [, nm, kr] of krasas) {
      const n = nStikla(nm);
      const nobide = (n - 1.5) * 1500; // jo lielāks n, jo vairāk novirzās uz leju
      const iz: [number, number] = [(A[0] + C[0]) / 2 + 4, (A[1] + C[1]) / 2 + (n - 1.5) * 60];
      line(ctx, ...ie, ...iz, kr, 1.5);
      line(ctx, ...iz, W - 20, iz[1] + 20 + nobide * 0.9, kr, 3);
    }
    text(ctx, p.gaisma === 'balta' ? 'Balta gaisma sadalās spektrā' : 'Vienkrāsaina gaisma tikai lūst, nesadalās', 16, 22, c.text, 13);
    text(ctx, 'violetā lūst visvairāk, sarkanā – vismazāk', W - 16, H - 12, c.muted, 11, 'right');
  },
  read: (p) => [
    [
      'Laušanas koeficients stiklam',
      p.gaisma === 'balta'
        ? 'no 1,51 (sarkanai) līdz 1,53 (violetai)'
        : String(nStikla(KRASAS.find(([k]) => k === p.gaisma)![1]).toFixed(3)).replace('.', ','),
    ],
  ],
};
export default sim;
