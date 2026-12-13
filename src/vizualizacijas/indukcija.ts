import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { line, text } from '../simulacijas/zimet';

// Elektromagnētiskā indukcija: magnētu kustina spolē; mainās plūsma Φ, inducējas EDS ℰ = −N·ΔΦ/Δt.
// Galvanometrs novirzās tikai kustības laikā; virziens atkarīgs no kustības virziena (Lenca likums).

const sim: SimDef<{ t: number }> = {
  id: 'indukcija',
  icon: '',
  title: 'Elektromagnētiskā indukcija',
  desc: '',
  theory: '',
  params: [
    { id: 'atr', label: 'Magnēta kustības ātrums', unit: '%', min: 0, max: 100, step: 5, value: 50 },
    { id: 'N', label: 'Vijumu skaits N', unit: '', min: 50, max: 500, step: 50, value: 200 },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  draw(ctx, W, H, p, st, c: Palette) {
    const cy = H / 2 - 20,
      sx = W * 0.55;
    // magnēts kustas turp un atpakaļ
    const om = 0.5 + (p.atr / 100) * 3;
    const x = sx - 150 + 90 * Math.sin(st.t * om);
    const v = 90 * om * Math.cos(st.t * om) * (p.atr > 0 ? 1 : 0);
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(x - 70, cy - 14, 40, 28);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(x - 30, cy - 14, 40, 28);
    text(ctx, 'N', x - 10, cy + 5, '#fff', 13, 'center');
    // spole
    for (let k = 0; k < 8; k++) {
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(sx + k * 12, cy, 6, 32, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // plūsmas maiņas ātrums ~ magnēta ātrums, tuvāk – lielāks
    const tuv = Math.exp(-Math.max(0, sx - (x + 10)) / 80);
    const eds = -(v / 300) * tuv * (p.N / 200);
    // galvanometrs
    const gx = sx + 50,
      gy = H - 40;
    ctx.strokeStyle = c.text;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(gx, gy, 32, Math.PI, 2 * Math.PI);
    ctx.stroke();
    const a = Math.max(-1.3, Math.min(1.3, eds * 2));
    line(ctx, gx, gy, gx + 28 * Math.sin(a), gy - 28 * Math.cos(a), c.bad, 2.5);
    line(ctx, sx, cy + 32, gx - 20, gy, c.muted, 1.5);
    line(ctx, sx + 84, cy + 32, gx + 20, gy, c.muted, 1.5);
    text(ctx, 'galvanometrs', gx, gy + 16, c.muted, 10, 'center');
    text(ctx, p.atr === 0 ? 'magnēts stāv – strāvas nav' : 'mainās magnētiskā plūsma → inducējas strāva', 16, 22, c.text, 13);
    text(ctx, `ℰ = −N·ΔΦ/Δt ≈ ${fmt(+(eds * 10).toFixed(1))} (relatīvi)`, 16, 42, c.accent, 12);
  },
  read: () => [['Strāva rodas', 'tikai tad, kad plūsma mainās']],
};
export default sim;
