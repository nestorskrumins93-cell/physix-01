import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { dot, line, text } from '../simulacijas/zimet';

// Stīgas instruments: īsāka vai stiprāk nospriegota stīga svārstās ātrāk un skan augstāk.
// f = (1 / 2L)·√(F / μ), μ – stīgas masa uz garuma vienību.

const MU = 0.001; // kg/m
const freq = (p: any) => Math.sqrt(p.F / MU) / (2 * (p.L / 100));
const NOTIS = ['do', 'do#', 're', 're#', 'mi', 'fa', 'fa#', 'sol', 'sol#', 'la', 'la#', 'si'];
const nots = (f: number) => {
  const n = Math.round(12 * Math.log2(f / 440)) + 9;
  return `${NOTIS[((n % 12) + 12) % 12]}${4 + Math.floor(n / 12)}`;
};

const sim: SimDef<{ t: number }> = {
  id: 'stiga',
  icon: '',
  title: 'Stīga',
  desc: '',
  theory: '',
  params: [
    { id: 'L', label: 'Stīgas garums L', unit: 'cm', min: 20, max: 100, step: 1, value: 65 },
    { id: 'F', label: 'Nospriegojums F', unit: 'N', min: 20, max: 300, step: 5, value: 120 },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  draw(ctx, W, H, p, st, c: Palette) {
    const f = freq(p);
    const x0 = 40,
      gar = ((W - 80) * p.L) / 100,
      y = 90;
    ctx.fillStyle = '#b07a43';
    ctx.fillRect(x0 - 10, y - 40, W - 60, 80);
    // palēnināta svārstība: ātrāka pie lielākas frekvences
    const fazes = Math.sin(st.t * f * 0.05);
    ctx.strokeStyle = '#f5f5f5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const x = x0 + (gar * i) / 60;
      const yy = y + 22 * fazes * Math.sin((Math.PI * i) / 60);
      i ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy);
    }
    ctx.stroke();
    line(ctx, x0 + gar, y - 40, x0 + gar, y + 40, c.text, 4);
    dot(ctx, x0, y, 5, c.text);
    text(ctx, `L = ${p.L} cm`, x0 + gar / 2, y + 60, c.text, 12, 'center');
    text(ctx, `f ≈ ${fmt(Math.round(f))} Hz  (nots ~ ${nots(f)})`, x0, H - 50, c.accent, 16);
    text(ctx, 'īsāka vai vairāk nospriegota stīga → lielāka frekvence → augstāka skaņa', x0, H - 22, c.muted, 12);
  },
  read: (p) => [['Frekvence', `${fmt(Math.round(freq(p)))} Hz`]],
};
export default sim;
