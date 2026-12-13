import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { asis, likne, text } from '../simulacijas/zimet';

// Pašindukcija: ieslēdzot ķēdi ar spoli, strāva pieaug pakāpeniski I = I₀(1 − e^(−t·R/L)),
// jo spolē inducētais EDS pretojas strāvas maiņai. Spolē uzkrātā enerģija W = L·I²/2.

const sim: SimDef<{ t: number }> = {
  id: 'pasindukcija',
  icon: '',
  title: 'Pašindukcija',
  desc: '',
  theory: '',
  params: [
    { id: 'L', label: 'Induktivitāte L', unit: 'H', min: 0.1, max: 5, step: 0.1, value: 1 },
    { id: 'R', label: 'Pretestība R', unit: 'Ω', min: 1, max: 20, step: 1, value: 5 },
    { id: 'U', label: 'Spriegums U', unit: 'V', min: 1, max: 24, step: 1, value: 10 },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  isIdle: (st, p) => st.t > (6 * p.L) / p.R + 0.5,
  draw(ctx, W, H, p, st, c: Palette) {
    const I0 = p.U / p.R,
      tau = p.L / p.R;
    const tMax = 6 * tau;
    const t = Math.min(st.t, tMax);
    const I = (tt: number) => I0 * (1 - Math.exp(-tt / tau));
    const uz = asis(ctx, 40, 30, W * 0.55, H - 70, tMax, 0, I0 * 1.15, 't, s', 'I, A', c);
    likne(
      ctx,
      Array.from({ length: 80 }, (_, i) => uz((t * i) / 79, I((t * i) / 79))),
      c.accent,
      2.5,
    );
    likne(ctx, [uz(0, 0), uz(0, I0), uz(tMax, I0)], 'rgba(239,68,68,0.5)', 1.5); // bez spoles strāva uzreiz maksimāla
    // spuldze iedegas pakāpeniski
    const x = W * 0.8,
      y = H / 2 - 10;
    ctx.fillStyle = `rgba(253,224,71,${(I(t) / I0) ** 2})`;
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c.text;
    ctx.stroke();
    text(ctx, 'spuldze ar spoli', x, y + 46, c.muted, 11, 'center');
    text(ctx, `I = ${fmt(+I(t).toFixed(2))} A`, x, y + 64, c.text, 12, 'center');
    text(ctx, 'strāva pieaug pakāpeniski (sarkanā – bez spoles)', 16, 20, c.text, 12);
    text(ctx, `W = L·I²/2 = ${fmt(+((p.L * I(t) ** 2) / 2).toFixed(2))} J`, W - 16, H - 10, c.accent, 12, 'right');
  },
  read: (p) => [
    ['Laika konstante L/R', `${fmt(+(p.L / p.R).toFixed(2))} s`],
    ['Maks. enerģija', `${fmt(+((p.L * (p.U / p.R) ** 2) / 2).toFixed(2))} J`],
  ],
};
export default sim;
