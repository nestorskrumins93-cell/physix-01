import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { line, text } from '../simulacijas/zimet';

// Atbalss un eholokācija: skaņas impulss aiziet līdz šķērslim un atgriežas; s = v·t / 2.

const VIDES: Record<string, [string, number]> = {
  gaiss: ['Gaiss', 340],
  udens: ['Ūdens (sonārs)', 1500],
  terauds: ['Tērauds', 5000],
};

const sim: SimDef<{ t: number }> = {
  id: 'atbalss',
  icon: '',
  title: 'Atbalss',
  desc: '',
  theory: '',
  params: [
    { id: 's', label: 'Attālums līdz šķērslim s', unit: 'm', min: 10, max: 2000, step: 10, value: 170 },
    {
      id: 'vide',
      type: 'select',
      label: 'Vide',
      options: Object.entries(VIDES).map(([k, v]) => [k, `${v[0]} – ${v[1]} m/s`]),
      value: 'gaiss',
    },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  draw(ctx, W, H, p, st, c: Palette) {
    const v = VIDES[p.vide][1];
    const tKop = (2 * p.s) / v;
    const anim = 3; // viens turp un atpakaļ ceļš ekrānā ilgst 3 s
    const k = (st.t % (anim + 1)) / anim;
    const x0 = 50,
      x1 = W - 50,
      y = H / 2;
    ctx.fillStyle = p.vide === 'udens' ? 'rgba(59,130,246,0.15)' : 'transparent';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = c.muted;
    ctx.fillRect(x1, 30, 20, H - 60);
    text(ctx, 'šķērslis', x1 + 10, 22, c.muted, 11, 'center');
    ctx.fillStyle = c.accent;
    ctx.fillRect(x0 - 24, y - 14, 20, 28);
    line(ctx, x0 - 4, y, x1, y, c.border, 1);
    if (k <= 1) {
      const x = k < 0.5 ? x0 + (x1 - x0) * k * 2 : x1 - (x1 - x0) * (k - 0.5) * 2;
      ctx.strokeStyle = k < 0.5 ? c.warn : c.good;
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(x - (k < 0.5 ? 1 : -1) * i * 8, y, 14, k < 0.5 ? -0.8 : Math.PI - 0.8, k < 0.5 ? 0.8 : Math.PI + 0.8);
        ctx.stroke();
      }
    }
    text(ctx, `s = ${fmt(p.s)} m`, (x0 + x1) / 2, y - 26, c.text, 13, 'center');
    text(ctx, `t = ${fmt(+(Math.min(1, k) * tKop).toFixed(2))} s`, x0, H - 40, c.text, 15);
    text(
      ctx,
      `atbalss pēc ${fmt(+tKop.toFixed(2))} s:  s = v · t / 2 = ${v} · ${fmt(+tKop.toFixed(2))} / 2 = ${fmt(p.s)} m`,
      x0,
      H - 16,
      c.muted,
      12,
    );
  },
  read: (p) => [['Atbalss laiks t = 2s/v', `${fmt(+((2 * p.s) / VIDES[p.vide][1]).toFixed(3))} s`]],
};
export default sim;
