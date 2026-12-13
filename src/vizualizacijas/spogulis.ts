import type { Palette, SimDef } from '../types';
import { arrow, dot, line, text } from '../simulacijas/zimet';

// Gaismas atstarošanās: krišanas leņķis = atstarošanas leņķis; plakanā spogulī attēls ir simetrisks aiz spoguļa.

const RAD = Math.PI / 180;

const sim: SimDef = {
  id: 'spogulis',
  icon: '',
  title: 'Atstarošanās',
  desc: '',
  theory: '',
  isStatic: true,
  params: [
    {
      id: 'rez',
      type: 'select',
      label: 'Režīms',
      options: [
        ['stars', 'Stars uz spoguļa'],
        ['raupja', 'Raupja virsma (izkliedē)'],
        ['attels', 'Attēls plakanā spogulī'],
      ],
      value: 'stars',
    },
    { id: 'a', label: 'Krišanas leņķis α', unit: '°', min: 0, max: 80, step: 1, value: 40 },
  ],
  reset: () => ({}),
  step() {},
  draw(ctx, W, H, p, _st, c: Palette) {
    if (p.rez === 'attels') {
      const mx = W / 2;
      line(ctx, mx, 20, mx, H - 20, c.accent, 4);
      const ox = mx - 70 - p.a * 2,
        oy = H - 60,
        ix = 2 * mx - ox;
      arrow(ctx, ox, oy, ox, oy - 70, c.bad, 4);
      ctx.setLineDash([4, 4]);
      arrow(ctx, ix, oy, ix, oy - 70, 'rgba(239,68,68,0.5)', 3);
      // stari no priekšmeta galotnes uz aci un to turpinājums aiz spoguļa
      const ax = mx - 60,
        ay = 40;
      // atstarošanās punkts: kur taisne no attēla uz aci šķērso spoguli
      const sy = oy - 70 + ((ay - (oy - 70)) * (mx - ox)) / (mx - ox + (mx - ax));
      line(ctx, mx, sy, ix, oy - 70, c.muted, 1);
      ctx.setLineDash([]);
      line(ctx, ox, oy - 70, mx, sy, '#facc15', 2);
      arrow(ctx, mx, sy, ax, ay, '#facc15', 2);
      dot(ctx, ax, ay, 6, c.text);
      text(ctx, 'acs', ax - 10, ay - 10, c.text, 11, 'right');
      text(ctx, 'priekšmets', ox, oy + 18, c.text, 12, 'center');
      text(ctx, 'attēls (šķietams)', ix, oy + 18, c.muted, 12, 'center');
      text(
        ctx,
        `attālums līdz spogulim vienāds: ${Math.round(mx - ox)} px = ${Math.round(ix - mx)} px`,
        W / 2,
        H - 6,
        c.muted,
        11,
        'center',
      );
      return;
    }
    const cx = W / 2,
      cy = H - 40,
      R = 170;
    if (p.rez === 'raupja') {
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let x = 40; x <= W - 40; x += 10) ctx.lineTo(x, cy + (x % 20 ? 4 : -4));
      ctx.stroke();
      for (let i = -2; i <= 2; i++) {
        const x = cx + i * 50;
        line(ctx, x - R * Math.sin(p.a * RAD) * 0.8, cy - R * Math.cos(p.a * RAD) * 0.8, x, cy, '#facc15', 2);
        const b = (p.a + (i % 2 ? 1 : -1) * 25 * i) * RAD; // katrs stars atstarojas citā virzienā
        arrow(ctx, x, cy, x + 110 * Math.sin(b), cy - 110 * Math.cos(b), '#fb923c', 2);
      }
      text(
        ctx,
        'raupja virsma izkliedē gaismu uz visām pusēm – tāpēc priekšmetu redzam no jebkuras vietas',
        W / 2,
        20,
        c.text,
        12,
        'center',
      );
      return;
    }
    line(ctx, 40, cy, W - 40, cy, c.accent, 4);
    ctx.setLineDash([5, 5]);
    line(ctx, cx, cy, cx, cy - R - 10, c.muted, 1);
    ctx.setLineDash([]);
    const sx = cx - R * Math.sin(p.a * RAD),
      sy = cy - R * Math.cos(p.a * RAD);
    arrow(ctx, sx, sy, cx, cy, '#facc15', 3);
    arrow(ctx, cx, cy, cx + R * Math.sin(p.a * RAD), sy, '#fb923c', 3);
    ctx.strokeStyle = c.text;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, 40, -Math.PI / 2 - p.a * RAD, -Math.PI / 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 46, -Math.PI / 2, -Math.PI / 2 + p.a * RAD);
    ctx.stroke();
    text(ctx, `α = ${p.a}°`, cx - 58, cy - 50, '#facc15', 13, 'right');
    text(ctx, `β = ${p.a}°`, cx + 58, cy - 50, '#fb923c', 13);
    text(ctx, 'krītošais stars', sx, sy - 8, c.text, 11, 'center');
    text(ctx, 'perpendikuls', cx, cy - R - 16, c.muted, 11, 'center');
    text(ctx, 'krišanas leņķis = atstarošanas leņķis', W / 2, H - 10, c.text, 12, 'center');
  },
  read: (p) => [['Atstarošanas leņķis β', `${p.a}°`]],
};
export default sim;
