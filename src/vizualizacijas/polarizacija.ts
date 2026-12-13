import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { line, text } from '../simulacijas/zimet';

// Polarizācija: polarizators laiž cauri tikai vienā plaknē svārstošos viļņus; otrs (analizators) – I = I₀·cos²φ.

const RAD = Math.PI / 180;

const sim: SimDef<{ t: number }> = {
  id: 'polarizacija',
  icon: '',
  title: 'Polarizācija',
  desc: '',
  theory: '',
  params: [{ id: 'fi', label: 'Leņķis starp polarizatoriem φ', unit: '°', min: 0, max: 90, step: 1, value: 45 }],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  draw(ctx, W, H, p, st, c: Palette) {
    const cy = H / 2,
      x1 = W * 0.33,
      x2 = W * 0.62;
    const I = Math.cos(p.fi * RAD) ** 2;
    // nepolarizēta gaisma: svārstības visos virzienos
    for (let x = 20; x < x1 - 10; x += 26) {
      const a = st.t * 3 + x;
      for (let k = 0; k < 4; k++) {
        const v = a + (k * Math.PI) / 4;
        line(
          ctx,
          x - 14 * Math.sin(v) * 0.3,
          cy - 30 * Math.cos(v),
          x + 14 * Math.sin(v) * 0.3,
          cy + 30 * Math.cos(v),
          'rgba(250,204,21,0.5)',
          1.5,
        );
      }
    }
    // filtrs ar caurlaides virzienu (zilā līnija)
    const filtrs = (x: number, lenkis: number, nos: string) => {
      ctx.strokeStyle = c.text;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, cy, 16, 60, 0, 0, Math.PI * 2);
      ctx.stroke();
      line(
        ctx,
        x - 50 * Math.sin(lenkis * RAD) * 0.3,
        cy - 50 * Math.cos(lenkis * RAD),
        x + 50 * Math.sin(lenkis * RAD) * 0.3,
        cy + 50 * Math.cos(lenkis * RAD),
        c.accent,
        2,
      );
      text(ctx, nos, x, cy + 80, c.muted, 11, 'center');
    };
    filtrs(x1, 0, 'polarizators');
    filtrs(x2, p.fi, 'analizators');
    // starp filtriem: tikai vertikālas svārstības
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = x1 + 18; x < x2 - 18; x++) {
      const y = cy - 30 * Math.sin((x - st.t * 80) / 10);
      x === x1 + 18 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    // aiz analizatora: vājināta, pagriezta
    const A = 30 * Math.cos(p.fi * RAD);
    ctx.globalAlpha = 0.3 + 0.7 * I;
    ctx.beginPath();
    for (let x = x2 + 18; x < W - 30; x++) {
      const s = A * Math.sin((x - st.t * 80) / 10);
      const px = x + s * Math.sin(p.fi * RAD) * 0.3,
        py = cy - s * Math.cos(p.fi * RAD);
      x === x2 + 18 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
    text(ctx, `I = I₀ · cos²φ = ${fmt(Math.round(I * 100))}% no I₀`, 16, 22, c.text, 13);
    text(ctx, p.fi === 90 ? 'filtri sakrustoti – gaisma neiziet' : '', W - 16, H - 12, c.warn, 12, 'right');
  },
  read: (p) => [['Izejošā intensitāte', `${fmt(Math.round(Math.cos(p.fi * RAD) ** 2 * 100))}%`]],
};
export default sim;
