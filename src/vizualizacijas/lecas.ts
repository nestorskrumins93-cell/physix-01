import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { arrow, dot, line, text } from '../simulacijas/zimet';

// Gaismas laušana un lēcas: stars lūst uz robežas; lēca savāc vai izkliedē starus; attēls pēc 1/F = 1/d + 1/f.

const RAD = Math.PI / 180;
const VIDES: Record<string, [string, number]> = { udens: ['Ūdens', 1.33], stikls: ['Stikls', 1.5], dimants: ['Dimants', 2.42] };
/** Attēla attālums (cm); negatīvs – šķietams attēls tajā pašā pusē. */
export const attels = (F: number, d: number) => (Math.abs(d - F) < 1e-9 ? Infinity : (F * d) / (d - F));
// pārbaude: savācējlēca F = 10 cm, d = 30 cm → f = 15 cm
console.assert(attels(10, 30) === 15);

const sim: SimDef = {
  id: 'lecas',
  icon: '',
  title: 'Laušana un lēcas',
  desc: '',
  theory: '',
  isStatic: true,
  params: [
    {
      id: 'rez',
      type: 'select',
      label: 'Režīms',
      options: [
        ['lauzana', 'Gaismas laušana'],
        ['savaceja', 'Savācējlēca (+)'],
        ['izkliedeja', 'Izkliedētājlēca (−)'],
      ],
      value: 'savaceja',
    },
    { id: 'F', label: 'Fokusa attālums F', unit: 'cm', min: 5, max: 30, step: 1, value: 10 },
    { id: 'd', label: 'Priekšmeta attālums d', unit: 'cm', min: 3, max: 60, step: 1, value: 25 },
    { id: 'a', label: 'Krišanas leņķis (laušanai)', unit: '°', min: 0, max: 80, step: 1, value: 45 },
    {
      id: 'vide',
      type: 'select',
      label: 'Otrā vide (laušanai)',
      options: Object.entries(VIDES).map(([k, v]) => [k, `${v[0]} (n = ${v[1]})`]),
      value: 'stikls',
    },
  ],
  reset: () => ({}),
  step() {},
  draw(ctx, W, H, p, _st, c: Palette) {
    if (p.rez === 'lauzana') {
      const cx = W / 2,
        cy = H / 2,
        R = 110,
        n = VIDES[p.vide][1];
      const b = Math.asin(Math.sin(p.a * RAD) / n);
      ctx.fillStyle = 'rgba(96,165,250,0.18)';
      ctx.fillRect(0, cy, W, H - cy);
      line(ctx, 0, cy, W, cy, c.border, 1);
      ctx.setLineDash([4, 4]);
      line(ctx, cx, cy - R, cx, cy + R, c.muted, 1);
      ctx.setLineDash([]);
      arrow(ctx, cx - R * Math.sin(p.a * RAD), cy - R * Math.cos(p.a * RAD), cx, cy, '#facc15', 3);
      arrow(ctx, cx, cy, cx + R * Math.sin(b), cy + R * Math.cos(b), '#fb923c', 3);
      text(ctx, 'gaiss', 20, cy - 10, c.muted, 12);
      text(ctx, VIDES[p.vide][0].toLowerCase(), 20, cy + 20, c.muted, 12);
      text(ctx, `α = ${p.a}°`, cx - 20, cy - 30, '#facc15', 13, 'right');
      text(ctx, `β = ${fmt(+(b / RAD).toFixed(1))}°`, cx + 20, cy + 40, '#fb923c', 13);
      text(ctx, 'blīvākā vidē stars lūst tuvāk perpendikulam', W / 2, 18, c.text, 12, 'center');
      return;
    }
    const sav = p.rez === 'savaceja';
    const F = sav ? p.F : -p.F;
    const f = attels(F, p.d);
    const k = (W / 2 - 30) / Math.max(p.d, p.F * 1.3, 20);
    const lx = W / 2,
      ay = H / 2 + 20,
      h = 50;
    const X = (cm: number) => lx + cm * k;
    line(ctx, 10, ay, W - 10, ay, c.border, 1);
    // lēca
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(lx, ay, sav ? 10 : 4, 95, 0, 0, Math.PI * 2);
    ctx.stroke();
    if (!sav) {
      line(ctx, lx - 10, ay - 95, lx + 10, ay - 95, c.accent, 3);
      line(ctx, lx - 10, ay + 95, lx + 10, ay + 95, c.accent, 3);
    }
    for (const s of [-1, 1]) {
      dot(ctx, X(s * p.F), ay, 4, c.warn);
      text(ctx, 'F', X(s * p.F), ay + 18, c.warn, 12, 'center');
    }
    const ox = X(-p.d);
    arrow(ctx, ox, ay, ox, ay - h, c.bad, 3);
    const ih = Number.isFinite(f) ? (-h * f) / p.d : 0;
    const ix = X(f);
    // 1) paralēli asij → caur fokusu; 2) caur centru – taisni
    line(ctx, ox, ay - h, lx, ay - h, '#facc15', 1.5);
    const fx = X(F);
    const dirx = lx - fx,
      diry = ay - h - ay;
    if (F > 0) line(ctx, lx, ay - h, lx + (W - lx) * 1, ay - h + ((W - lx) * (ay - (ay - h))) / (fx - lx), '#facc15', 1.5);
    else line(ctx, lx, ay - h, W, ay - h + ((W - lx) * diry) / dirx, '#facc15', 1.5);
    line(ctx, ox, ay - h, W, ay - h + ((W - ox) * h) / (lx - ox), '#fb923c', 1.5);
    if (Number.isFinite(f) && Math.abs(ix - lx) < W) {
      if (f < 0) ctx.setLineDash([4, 4]);
      if (f < 0) {
        line(ctx, lx, ay - h, ix, ay - ih, c.muted, 1);
        line(ctx, ox, ay - h, ix, ay - ih, c.muted, 1);
      }
      arrow(ctx, ix, ay, ix, ay - ih, f > 0 ? c.good : 'rgba(34,197,94,0.6)', 3);
      ctx.setLineDash([]);
    }
    const veids = !Number.isFinite(f) ? 'attēla nav (stari paralēli)' : f > 0 ? 'reāls, apgriezts' : 'šķietams, tiešs';
    const lielums = Number.isFinite(f) ? (Math.abs(f / p.d) > 1 ? 'palielināts' : 'samazināts') : '';
    text(ctx, `Attēls: ${veids}${lielums ? ', ' + lielums : ''}`, 14, 20, c.text, 13);
    text(ctx, `D = 1/F = ${fmt(+(100 / F).toFixed(1))} dptr`, W - 14, 20, c.accent, 13, 'right');
  },
  read: (p) => {
    if (p.rez === 'lauzana') return [['Laušanas leņķis', `${fmt(+(Math.asin(Math.sin(p.a * RAD) / VIDES[p.vide][1]) / RAD).toFixed(1))}°`]];
    const F = p.rez === 'savaceja' ? p.F : -p.F,
      f = attels(F, p.d);
    return [
      ['Attēla attālums f', Number.isFinite(f) ? `${fmt(+f.toFixed(1))} cm` : '∞'],
      ['Optiskais stiprums D', `${fmt(+(100 / F).toFixed(1))} dptr`],
    ];
  },
};
export default sim;
