import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { arrow, dot, likne, line, text } from '../simulacijas/zimet';

// Brīvā krišana un sviedieni: horizontāli kustība vienmērīga, vertikāli – ar paātrinājumu g.
// x = v₀·cos α·t, y = h + v₀·sin α·t − g·t²/2.

const G = 9.8;
export function lidojums(p: any) {
  const a = (p.alfa * Math.PI) / 180;
  const vx = p.v0 * Math.cos(a),
    vy = p.v0 * Math.sin(a);
  const t = (vy + Math.sqrt(vy * vy + 2 * G * p.h)) / G;
  return { vx, vy, t, L: vx * t, hMax: p.h + ((vy * vy) / (2 * G)) * (vy > 0 ? 1 : 0) };
}
// pārbaude: horizontāli no 20 m ar 10 m/s → t ≈ 2,02 s, L ≈ 20,2 m
console.assert(Math.abs(lidojums({ v0: 10, alfa: 0, h: 20 }).L - 20.2) < 0.1);

const sim: SimDef<{ t: number }> = {
  id: 'sviediens',
  icon: '',
  title: 'Sviediens',
  desc: '',
  theory: '',
  params: [
    { id: 'v0', label: 'Sākuma ātrums v₀', unit: 'm/s', min: 0, max: 30, step: 1, value: 10 },
    { id: 'alfa', label: 'Leņķis pret horizontu α', unit: '°', min: -90, max: 90, step: 5, value: 0 },
    { id: 'h', label: 'Sākuma augstums h', unit: 'm', min: 0, max: 50, step: 1, value: 20 },
  ],
  reset: () => ({ t: 0 }),
  step(st, p, dt) {
    st.t = Math.min(lidojums(p).t, st.t + dt);
  },
  isIdle: (st, p) => st.t >= lidojums(p).t,
  draw(ctx, W, H, p, st, c: Palette) {
    const { vx, vy, t: tKop, L, hMax } = lidojums(p);
    const k = Math.min((W - 80) / Math.max(L, 10), (H - 50) / Math.max(hMax, 10));
    const X = (x: number) => 40 + x * k,
      Y = (y: number) => H - 20 - y * k;
    line(ctx, 0, Y(0), W, Y(0), c.muted, 2);
    if (p.h) {
      ctx.fillStyle = c.border;
      ctx.fillRect(10, Y(p.h), 30, p.h * k);
    }
    const pos = (t: number): [number, number] => [X(vx * t), Y(p.h + vy * t - (G * t * t) / 2)];
    likne(
      ctx,
      Array.from({ length: 60 }, (_, i) => pos((tKop * i) / 59)),
      c.border,
      1,
    );
    // stroboskopiski punkti ik pēc 0,25 s
    for (let t = 0; t <= st.t; t += 0.25) dot(ctx, ...pos(t), 3, c.muted);
    const [x, y] = pos(st.t);
    dot(ctx, x, y, 7, c.bad);
    const vyt = vy - G * st.t;
    arrow(ctx, x, y, x + vx * 3, y, c.accent, 2);
    arrow(ctx, x, y, x, y - vyt * 3, c.good, 2);
    text(
      ctx,
      `t = ${fmt(+st.t.toFixed(2))} s   lidojuma tālums L = ${fmt(+L.toFixed(1))} m   laiks ${fmt(+tKop.toFixed(2))} s`,
      16,
      20,
      c.text,
      12,
    );
    text(ctx, 'zils – horizontālais ātrums (nemainās), zaļš – vertikālais (mainās)', 16, 38, c.muted, 11);
  },
  read: (p) => {
    const { t, L } = lidojums(p);
    return [
      ['Lidojuma laiks', `${fmt(+t.toFixed(2))} s`],
      ['Tālums', `${fmt(+L.toFixed(1))} m`],
    ];
  },
};
export default sim;
