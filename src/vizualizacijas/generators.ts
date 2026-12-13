import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { asis, dot, line, likne, text } from '../simulacijas/zimet';

// Maiņstrāvas ģenerators: rāmis griežas magnētiskajā laukā, inducētais spriegums u = U₀·sin(ωt);
// efektīvā vērtība U = U₀/√2.

const sim: SimDef<{ t: number }> = {
  id: 'generators',
  icon: '',
  title: 'Maiņstrāvas ģenerators',
  desc: '',
  theory: '',
  params: [
    { id: 'U0', label: 'Amplitūda U₀', unit: 'V', min: 10, max: 400, step: 5, value: 325 },
    { id: 'f', label: 'Frekvence f', unit: 'Hz', min: 1, max: 60, step: 1, value: 50 },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  draw(ctx, W, H, p, st, c: Palette) {
    const tReal = (st.t * 0.5) / p.f; // palēnināts: ekrānā viens apgrieziens ilgst 2 s neatkarīgi no f
    const fi = 2 * Math.PI * p.f * tReal;
    // magnēts un rāmis (skatā no sāniem rāmja projekcija saīsinās ar cos)
    const cx = 110,
      cy = H / 2 - 10;
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(cx - 95, cy - 45, 26, 90);
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(cx + 69, cy - 45, 26, 90);
    text(ctx, 'N', cx - 82, cy + 5, '#fff', 14, 'center');
    text(ctx, 'S', cx + 82, cy + 5, '#fff', 14, 'center');
    for (let y = -30; y <= 30; y += 15) line(ctx, cx - 66, cy + y, cx + 66, cy + y, c.border, 1);
    const pl = 55 * Math.cos(fi);
    ctx.strokeStyle = c.warn;
    ctx.lineWidth = 3;
    ctx.strokeRect(cx - Math.abs(pl), cy - 40, 2 * Math.abs(pl) + 0.5, 80);
    text(ctx, 'rāmis griežas', cx, cy + 62, c.muted, 11, 'center');
    // u(t) grafiks
    const T = 1 / p.f;
    const uz = asis(ctx, 230, 24, W - 250, H - 70, 2 * T, -p.U0 * 1.1, p.U0 * 1.1, 't', 'u, V', c);
    const tt = tReal % (2 * T);
    likne(
      ctx,
      Array.from({ length: 120 }, (_, i) => uz((2 * T * i) / 119, p.U0 * Math.sin(2 * Math.PI * p.f * ((2 * T * i) / 119)))),
      c.border,
      1.5,
    );
    likne(
      ctx,
      Array.from({ length: 80 }, (_, i) => uz((tt * i) / 79, p.U0 * Math.sin(2 * Math.PI * p.f * ((tt * i) / 79)))),
      c.accent,
      2.5,
    );
    dot(ctx, ...uz(tt, p.U0 * Math.sin(fi)), 4, c.accent);
    const ue = p.U0 / Math.SQRT2;
    ctx.setLineDash([4, 4]);
    line(ctx, ...uz(0, ue), ...uz(2 * T, ue), c.good, 1);
    ctx.setLineDash([]);
    text(ctx, `U_ef = U₀/√2 = ${fmt(Math.round(ue))} V`, W - 20, uz(0, ue)[1] - 6, c.good, 11, 'right');
    text(ctx, `u = ${fmt(Math.round(p.U0 * Math.sin(fi)))} V`, 230, H - 16, c.text, 13);
    text(ctx, `T = ${fmt(+(1000 * T).toFixed(1))} ms`, W - 20, H - 16, c.muted, 12, 'right');
  },
  read: (p) => [
    ['Efektīvais spriegums', `${fmt(Math.round(p.U0 / Math.SQRT2))} V`],
    ['Periods T', `${fmt(+(1000 / p.f).toFixed(1))} ms`],
  ],
};
export default sim;
