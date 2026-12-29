import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { arrow, line, text } from '../simulacijas/zimet';
import { VIELAS } from './blivums';

// Arhimēda spēks: ķermeni uz dinamometra nolaiž šķidrumā; svars samazinās par F_A = ρ_š·g·V.

const G = 9.8;
const SK: Record<string, [string, number]> = {
  udens: ['Ūdens', 1000],
  sals: ['Sālsūdens', 1200],
  ella: ['Eļļa', 900],
  spirts: ['Spirts', 800],
};
export const speki = (p: any) => {
  const V = p.V / 1e6; // cm³ → m³
  const m = VIELAS[p.viela][1] * 1000 * V;
  const FA = SK[p.sk][1] * G * V;
  return { svars: m * G, FA, ud: m * G - FA, peld: VIELAS[p.viela][1] * 1000 < SK[p.sk][1] };
};
// pārbaude: 100 cm³ ūdenī → F_A = 0,98 N
console.assert(Math.abs(speki({ V: 100, viela: 'alumins', sk: 'udens' }).FA - 0.98) < 1e-9);

const sim: SimDef<{ t: number }> = {
  id: 'arhimeds',
  icon: '',
  title: 'Arhimēda spēks',
  desc: '',
  theory: '',
  params: [
    {
      id: 'viela',
      type: 'select',
      label: 'Ķermenis',
      options: Object.entries(VIELAS)
        .filter(([k]) => k !== 'udens')
        .map(([k, v]) => [k, v[0]]),
      value: 'alumins',
    },
    { id: 'V', label: 'Tilpums V', unit: 'cm³', min: 10, max: 500, step: 10, value: 100 },
    {
      id: 'sk',
      type: 'select',
      label: 'Šķidrums',
      options: Object.entries(SK).map(([k, v]) => [k, `${v[0]} (${v[1]} kg/m³)`]),
      value: 'udens',
    },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  isIdle: (st) => st.t > 3,
  draw(ctx, W, H, p, st, c: Palette) {
    const { svars, FA, ud, peld } = speki(p);
    const k = Math.min(1, st.t / 2); // cik dziļi iegremdēts
    const iegr = peld ? Math.min(k, (VIELAS[p.viela][1] * 1000) / SK[p.sk][1]) : k;
    const dyn = svars - SK[p.sk][1] * G * (p.V / 1e6) * iegr;
    const tx = W * 0.22,
      tw = W * 0.36,
      virsma = 120,
      s = 26 + Math.cbrt(p.V) * 3;
    ctx.fillStyle = 'rgba(59,130,246,0.3)';
    ctx.fillRect(tx, virsma, tw, H - virsma - 10);
    ctx.strokeStyle = c.text;
    ctx.lineWidth = 2;
    ctx.strokeRect(tx, 70, tw, H - 80);
    const kx = tx + tw / 2,
      ky = virsma - s + s * iegr;
    if (!peld || k < 1) {
      line(ctx, kx, 10, kx, ky, c.muted, 1.5);
      ctx.fillStyle = c.muted;
      ctx.fillRect(kx - 8, 10, 16, 26);
    }
    ctx.fillStyle = VIELAS[p.viela][2];
    ctx.fillRect(kx - s / 2, ky, s, s);
    arrow(ctx, kx + s / 2 + 8, ky + s / 2, kx + s / 2 + 8, ky + s / 2 + 20 + svars * 8, c.warn, 2);
    if (iegr > 0) arrow(ctx, kx - s / 2 - 8, ky + s / 2, kx - s / 2 - 8, ky + s / 2 - 10 - FA * iegr * 8, c.good, 3);
    text(ctx, 'mg', kx + s / 2 + 12, ky + s + 14, c.warn, 11);
    text(ctx, 'F_A', kx - s / 2 - 14, ky - 6, c.good, 11, 'right');
    const x = W * 0.64;
    text(ctx, `svars gaisā: ${fmt(+svars.toFixed(2))} N`, x, 50, c.text, 13);
    text(ctx, `dinamometrs šķidrumā: ${fmt(+Math.max(0, dyn).toFixed(2))} N`, x, 76, c.text, 13);
    text(ctx, `F_A = ρ_š · g · V = ${fmt(+(FA * iegr).toFixed(2))} N`, x, 108, c.good, 13);
    text(ctx, peld ? 'ρ ķermenim < ρ šķidrumam → peld' : ud > 1e-9 ? 'ρ ķermenim > ρ šķidrumam → grimst' : 'blīvumi vienādi → paliek, kur ielikts', x, 140, c.accent, 13);
  },
  read: (p) => {
    const { FA, ud } = speki(p);
    return [
      ['Arhimēda spēks', `${fmt(+FA.toFixed(2))} N`],
      ['Svars šķidrumā', `${fmt(+Math.max(0, ud).toFixed(2))} N`],
    ];
  },
};
export default sim;
