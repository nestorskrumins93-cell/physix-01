import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { text } from '../simulacijas/zimet';

// De Brojī vilnis: katrai daļiņai λ = h/(m·v). Atomā stabila ir orbīta, kurā ietilpst vesels skaits viļņu (2πr = nλ).

const H = 6.63e-34;
const OBJ: Record<string, [string, number]> = {
  elektrons: ['Elektrons', 9.11e-31],
  protons: ['Protons', 1.67e-27],
  bumba: ['Tenisa bumba', 0.058],
};
const zin = (x: number) => {
  const e = Math.floor(Math.log10(x));
  const s = String(e)
    .replace('-', '⁻')
    .replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]);
  return `${fmt(+(x / 10 ** e).toPrecision(2))}·10${s}`;
};

const sim: SimDef<{ t: number }> = {
  id: 'debroji',
  icon: '',
  title: 'De Brojī vilnis',
  desc: '',
  theory: '',
  params: [
    { id: 'n', label: 'Viļņu skaits orbītā n', unit: '', min: 1, max: 6, step: 1, value: 3 },
    { id: 'obj', type: 'select', label: 'Daļiņa', options: Object.entries(OBJ).map(([k, v]) => [k, v[0]]), value: 'elektrons' },
    { id: 'v', label: 'Ātrums v', unit: 'm/s', min: 1, max: 1e7, step: 1, value: 2e6 },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  draw(ctx, W, Hh, p, st, c: Palette) {
    const cx = 130,
      cy = Hh / 2,
      R = 70 + p.n * 8;
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 360; i++) {
      const a = (i * Math.PI) / 180;
      const r = R + 12 * Math.sin(p.n * a) * Math.cos(st.t * 3);
      i ? ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)) : ctx.moveTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
    }
    ctx.stroke();
    text(ctx, `2πr = ${p.n}λ – stāvvilnis`, cx, Hh - 10, c.muted, 11, 'center');
    const [nos, m] = OBJ[p.obj];
    const lam = H / (m * p.v);
    const x = 300;
    text(ctx, `${nos}, v = ${zin(p.v)} m/s`, x, 60, c.text, 13);
    text(ctx, `λ = h / (m·v) = ${zin(lam)} m`, x, 88, c.accent, 14);
    text(
      ctx,
      lam > 1e-11 ? 'salīdzināms ar atoma izmēru (10⁻¹⁰ m) – viļņu īpašības svarīgas' : 'daudz mazāks par atomu – viļņu īpašības nemanāmas',
      x,
      116,
      c.muted,
      12,
    );
  },
  read: (p) => [['λ', `${zin(H / (OBJ[p.obj][1] * p.v))} m`]],
};
export default sim;
