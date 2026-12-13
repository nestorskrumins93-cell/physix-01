import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { line, text } from '../simulacijas/zimet';

// Elektromagnētiskais vilnis: E un B svārstās perpendikulāri viens otram un izplatīšanās virzienam; λ = c / f.

const C = 3e8;
const ziniski = (x: number) => {
  const e = Math.floor(Math.log10(x));
  const sup = String(e)
    .replace('-', '⁻')
    .replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]);
  return e >= -2 && e < 4 ? fmt(+x.toPrecision(3)) : `${fmt(+(x / 10 ** e).toPrecision(3))}·10${sup}`;
};

const sim: SimDef<{ t: number }> = {
  id: 'em-vilnis',
  icon: '',
  title: 'Elektromagnētiskais vilnis',
  desc: '',
  theory: '',
  params: [{ id: 'lg', label: 'Frekvence (log₁₀ f)', unit: '', min: 3, max: 20, step: 0.1, value: 8 }],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  draw(ctx, W, H, p, st, c: Palette) {
    const f = 10 ** p.lg;
    const y = H / 2,
      x0 = 30,
      gar = W - 60;
    const vilni = 3; // ekrānā vienmēr 3 viļņa garumi
    line(ctx, x0, y, x0 + gar, y, c.border, 1);
    // E vertikāli (sarkans), B "dziļumā" – attēlots slīpi (zils)
    for (const [kr, sx, sy] of [
      [c.bad, 0, 1],
      [c.accent, 0.25, -0.3], // B – perspektīvā "dziļumā", lai līkne nepārklātos
    ] as [string, number, number][]) {
      ctx.strokeStyle = kr;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 200; i++) {
        const x = (i / 200) * gar;
        const a = 70 * Math.sin(2 * Math.PI * (x / (gar / vilni) - st.t * 0.5));
        const px = x0 + x + a * sx,
          py = y - a * sy;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.stroke();
      for (let i = 0; i <= 24; i++) {
        const x = (i / 24) * gar;
        const a = 70 * Math.sin(2 * Math.PI * (x / (gar / vilni) - st.t * 0.5));
        line(ctx, x0 + x, y, x0 + x + a * sx, y - a * sy, kr, 0.7);
      }
    }
    text(ctx, 'E', x0, y - 78, c.bad, 14);
    text(ctx, 'B', x0 + 30, y + 40, c.accent, 14);
    text(ctx, '→ c = 3·10⁸ m/s', W - 30, y + 18, c.text, 12, 'right');
    text(ctx, `f = ${ziniski(f)} Hz   λ = c/f = ${ziniski(C / f)} m`, x0, 22, c.text, 13);
  },
  read: (p) => [['Viļņa garums λ', `${ziniski(C / 10 ** p.lg)} m`]],
};
export default sim;
