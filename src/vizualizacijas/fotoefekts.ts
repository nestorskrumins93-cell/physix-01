import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { arrow, dot, rnd, text } from '../simulacijas/zimet';
import { vilnKrasa } from './interference';

// Fotoefekts: fotons ar enerģiju E = h·f izsit elektronu, ja E > izejas darbs A; E_k = h·f − A.
// Intensitāte maina elektronu skaitu, bet ne to ātrumu.

const H_EV = 4.14e-15; // Planka konstante eV·s
const METALI: Record<string, [string, number]> = {
  cezijs: ['Cēzijs', 2.1],
  natrijs: ['Nātrijs', 2.3],
  cinks: ['Cinks', 4.3],
  vars: ['Varš', 4.7],
};
export const kinetiska = (p: any) => (H_EV * 3e8) / (p.lam * 1e-9) - METALI[p.met][1];
// pārbaude: 400 nm fotons ≈ 3,1 eV; nātrijam E_k ≈ 0,8 eV
console.assert(Math.abs(kinetiska({ lam: 400, met: 'natrijs' }) - 0.805) < 0.01);

const sim: SimDef<{ t: number }> = {
  id: 'fotoefekts',
  icon: '',
  title: 'Fotoefekts',
  desc: '',
  theory: '',
  params: [
    { id: 'lam', label: 'Viļņa garums λ', unit: 'nm', min: 150, max: 750, step: 10, value: 400 },
    { id: 'I', label: 'Intensitāte', unit: '%', min: 0, max: 100, step: 10, value: 60 },
    {
      id: 'met',
      type: 'select',
      label: 'Metāls',
      options: Object.entries(METALI).map(([k, v]) => [k, `${v[0]} (A = ${v[1]} eV)`]),
      value: 'natrijs',
    },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  draw(ctx, W, H, p, st, c: Palette) {
    const Ef = (H_EV * 3e8) / (p.lam * 1e-9);
    const Ek = Ef - METALI[p.met][1];
    const kr = p.lam < 380 ? 'hsla(280,80%,70%,0.9)' : vilnKrasa(p.lam);
    const mx = W * 0.45;
    ctx.fillStyle = c.muted;
    ctx.fillRect(mx, 40, 24, H - 80);
    text(ctx, METALI[p.met][0], mx + 12, H - 22, c.text, 12, 'center');
    // fotoni lido uz metālu
    const n = Math.round(p.I / 10);
    for (let i = 0; i < n; i++) {
      const k = (st.t * 0.6 + rnd(i)) % 1;
      const y = 50 + rnd(i + 30) * (H - 100);
      const x = 20 + k * (mx - 40);
      ctx.strokeStyle = kr;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let s = 0; s < 24; s++) ctx.lineTo(x - 24 + s, y + 4 * Math.sin(s * (900 / p.lam)));
      ctx.stroke();
      // izsistie elektroni lido prom ar ātrumu ~ √E_k
      if (Ek > 0) {
        const ke = (st.t * 0.6 + rnd(i) + 0.5) % 1;
        dot(ctx, mx + 30 + ke * Math.sqrt(Ek) * 120, y - ke * 20, 4, c.accent);
      }
    }
    text(ctx, `fotona enerģija E = h·f = ${fmt(+Ef.toFixed(2))} eV`, 16, 22, c.text, 13);
    text(
      ctx,
      Ek > 0 ? `E_k = h·f − A = ${fmt(+Ek.toFixed(2))} eV – elektroni izlido` : `h·f < A – elektroni neizlido, lai cik spoža gaisma!`,
      mx + 40,
      50,
      Ek > 0 ? c.good : c.warn,
      12,
    );
    if (Ek > 0) arrow(ctx, mx + 40, 70, mx + 40 + Math.min(150, Math.sqrt(Ek) * 120), 70, c.accent, 2);
    text(ctx, p.lam < 380 ? 'ultravioletais' : '', 20, H - 12, c.muted, 11);
  },
  read: (p) => [
    ['Fotona enerģija', `${fmt(+((H_EV * 3e8) / (p.lam * 1e-9)).toFixed(2))} eV`],
    ['Elektrona E_k', kinetiska(p) > 0 ? `${fmt(+kinetiska(p).toFixed(2))} eV` : 'neizlido'],
  ],
};
export default sim;
