import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { line, text } from '../simulacijas/zimet';

// Apgaismojums E = I·cos α / r²: divkāršojot attālumu, apgaismojums samazinās 4 reizes.

const RAD = Math.PI / 180;
const apg = (p: any) => (p.I * Math.cos(p.a * RAD)) / (p.r * p.r);

const sim: SimDef = {
  id: 'apgaismojums',
  icon: '',
  title: 'Apgaismojums',
  desc: '',
  theory: '',
  isStatic: true,
  params: [
    { id: 'I', label: 'Gaismas stiprums I', unit: 'cd', min: 10, max: 1000, step: 10, value: 100 },
    { id: 'r', label: 'Attālums r', unit: 'm', min: 0.5, max: 4, step: 0.1, value: 1 },
    { id: 'a', label: 'Krišanas leņķis α', unit: '°', min: 0, max: 80, step: 1, value: 0 },
  ],
  reset: () => ({}),
  step() {},
  draw(ctx, W, H, p, _st, c: Palette) {
    const E = apg(p);
    const lx = 50,
      ly = H / 2;
    const sx = lx + 60 + p.r * ((W - 200) / 4);
    // gaismas konuss uz virsmu; laukums aug ar r², tāpēc gaisma "izplūst"
    const pus = 12 * p.r;
    ctx.fillStyle = `rgba(253,224,71,${Math.min(0.85, 0.1 + E / 300)})`;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(sx, ly - pus * 3);
    ctx.lineTo(sx, ly + pus * 3);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(lx, ly, 14, 0, Math.PI * 2);
    ctx.fill();
    // virsma pagriezta par leņķi α
    const dx = Math.sin(p.a * RAD) * 70,
      dy = Math.cos(p.a * RAD) * 70;
    line(ctx, sx - dx, ly - dy, sx + dx, ly + dy, c.text, 5);
    text(ctx, `r = ${fmt(p.r)} m`, (lx + sx) / 2, ly + 90, c.muted, 12, 'center');
    text(ctx, `E = I·cos α / r² = ${fmt(+E.toFixed(1))} lx`, 16, 22, c.text, 14);
    text(ctx, 'divreiz tālāk → 4 reizes mazāks apgaismojums', W - 16, H - 12, c.muted, 11, 'right');
  },
  read: (p) => [['Apgaismojums E', `${fmt(+apg(p).toFixed(1))} lx`]],
};
export default sim;
