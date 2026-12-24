import { icon } from '../core/icons';
import { fmt } from '../core/store';
import type { Palette, SimDef, SimEqFn } from '../types';
import { line, text } from './zimet';

// Termiskā izplešanās: divi stieņi no dažādiem materiāliem un no tiem salikta bimetāla plāksne.

const ALFA: Record<string, [string, number, string]> = {
  terauds: ['Tērauds', 12e-6, '#8b93a1'],
  alumins: ['Alumīnijs', 23e-6, '#c9d1dc'],
  vars: ['Varš', 17e-6, '#d9864a'],
  stikls: ['Stikls', 9e-6, '#9fd8d0'],
  betons: ['Betons', 12e-6, '#a8a29e'],
};
const opcijas = Object.entries(ALFA).map(([k, v]) => [k, v[0]] as [string, string]);
const dl = (p: any, k: string) => ALFA[k][1] * p.l0 * p.dt;
const ziniski = (x: number) => (x >= 0.1 ? `${fmt(+x.toPrecision(3))} m` : `${fmt(+(x * 1000).toPrecision(3))} mm`);

const sim: SimDef = {
  id: 'izplesanas',
  icon: icon('sliders', 24),
  title: 'Termiskā izplešanās',
  desc: 'Sildi divus stieņus no dažādiem materiāliem un salīdzini pagarinājumu. Bimetāla plāksne izliecas uz mazākās izplešanās pusi.',
  theory: 'Δl = α·l₀·Δt · l = l₀(1 + α·Δt)',
  free: true,
  bezLaika: true,
  isStatic: true,
  params: [
    { id: 'a', type: 'select', label: 'Augšējais stienis', options: opcijas, value: 'alumins' },
    { id: 'b', type: 'select', label: 'Apakšējais stienis', options: opcijas, value: 'terauds' },
    { id: 'l0', label: 'Sākuma garums l₀', unit: 'm', min: 0.01, max: 10000, step: 0.1, value: 1 },
    { id: 'dt', label: 'Temperatūras izmaiņa Δt', unit: '°C', min: -100, max: 1000, step: 10, value: 100 },
  ],
  reset: () => ({}),
  step() {},
  draw(ctx, W, _H, p, _st, c: Palette) {
    // pagarinājumu attēlo palielinātu, lai to var redzēt
    const L = W * 0.55,
      x0 = 30;
    const maxDl = Math.max(Math.abs(dl(p, p.a)), Math.abs(dl(p, p.b)), 1e-12);
    const sk = (L * 0.25) / maxDl;
    [p.a, p.b].forEach((k, i) => {
      const y = 40 + i * 70;
      ctx.fillStyle = ALFA[k][2];
      ctx.fillRect(x0, y, L + dl(p, k) * sk, 22);
      ctx.setLineDash([4, 4]);
      line(ctx, x0 + L, y - 8, x0 + L, y + 30, c.muted, 1);
      ctx.setLineDash([]);
      text(ctx, `${ALFA[k][0]}: Δl = ${ziniski(dl(p, k))}`, x0, y - 6, c.text, 12);
    });
    text(ctx, 'pārtrauktā līnija – garums pirms sildīšanas (pagarinājums palielināts)', x0, 152, c.muted, 11);
    // bimetāla plāksne: izliecas uz tā materiāla pusi, kas izplešas mazāk
    const cx = W * 0.8,
      cy = 60,
      len = W * 0.15;
    const liek = Math.max(-1, Math.min(1, (ALFA[p.a][1] - ALFA[p.b][1]) * p.dt * 400)) * 0.9;
    // kreisais slānis = augšējā stieņa materiāls, labais = apakšējā; loka parametriskā forma
    const punkts = (sx: number, i: number): [number, number] => {
      const a = liek * sx;
      const x = Math.abs(liek) < 1e-3 ? 0 : (len * (1 - Math.cos(a))) / liek;
      const y = Math.abs(liek) < 1e-3 ? sx * len : (len * Math.sin(a)) / liek;
      const o = i ? 3.5 : -3.5;
      return [cx + x + o * Math.cos(a), cy + y - o * Math.sin(a)];
    };
    [0, 1].forEach((i) => {
      ctx.strokeStyle = ALFA[i ? p.b : p.a][2];
      ctx.lineWidth = 7;
      ctx.beginPath();
      for (let k = 0; k <= 20; k++) {
        const [x, y] = punkts(k / 20, i);
        k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    });
    line(ctx, cx - 20, cy, cx + 20, cy, c.text, 3);
    text(ctx, 'Bimetāla plāksne', cx + 4, 40, c.text, 12, 'center');
    text(
      ctx,
      liek > 0.02
        ? `liecas uz ${ALFA[p.b][0].toLowerCase()} pusi →`
        : liek < -0.02
          ? `← liecas uz ${ALFA[p.a][0].toLowerCase()} pusi`
          : 'taisna',
      cx + 4,
      cy + len + 40,
      c.muted,
      11,
      'center',
    );
  },
  read: (p) => [
    [`Δl (${ALFA[p.a][0].toLowerCase()})`, ziniski(dl(p, p.a))],
    [`Δl (${ALFA[p.b][0].toLowerCase()})`, ziniski(dl(p, p.b))],
    ['Jaunais garums (augšējais)', `${fmt(+(p.l0 + dl(p, p.a)).toPrecision(7))} m`],
  ],
};
export default sim;

export const formulas: SimEqFn = (p) =>
  [p.a, p.b].map((k) => [
    `Pagarinājums: ${ALFA[k][0].toLowerCase()}`,
    'Δl = α·l₀·Δt',
    `Δl = ${fmt(ALFA[k][1] * 1e6)}·10⁻⁶ · ${fmt(p.l0)} · ${fmt(p.dt)} = ${ziniski(dl(p, k))}`,
  ]);
