import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { arrow, dot, line, text } from '../simulacijas/zimet';

// Magnētiskā lauka spēks: Ampēra spēks uz vadu F = B·I·l·sin α (kreisās rokas likums)
// un Lorenca spēks uz kustīgu lādiņu – daļiņa riņķo pa r = m·v/(q·B).

const sim: SimDef<{ t: number }> = {
  id: 'magnetspeks',
  icon: '',
  title: 'Ampēra un Lorenca spēks',
  desc: '',
  theory: '',
  params: [
    {
      id: 'rez',
      type: 'select',
      label: 'Režīms',
      options: [
        ['ampers', 'Vads ar strāvu (Ampēra spēks)'],
        ['lorencs', 'Lādēta daļiņa (Lorenca spēks)'],
      ],
      value: 'ampers',
    },
    { id: 'B', label: 'Magnētiskā indukcija B', unit: 'T', min: 0.05, max: 1, step: 0.05, value: 0.5 },
    { id: 'I', label: 'Strāva I (vadam)', unit: 'A', min: -10, max: 10, step: 1, value: 4 },
    { id: 'v', label: 'Daļiņas ātrums (relatīvi)', unit: '%', min: 10, max: 100, step: 5, value: 50 },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  draw(ctx, W, H, p, st, c: Palette) {
    // B vērsts prom no mums (×)
    for (let x = 24; x < W; x += 36) for (let y = 20; y < H; y += 34) text(ctx, '×', x, y, c.border, 12, 'center');
    text(ctx, `B = ${fmt(p.B)} T (prom no mums)`, W - 12, H - 8, c.muted, 11, 'right');
    if (p.rez === 'ampers') {
      const l = 0.2,
        F = p.B * p.I * l;
      const cx = W / 2;
      // vads vertikāli; strāva uz augšu (I > 0) → spēks pa kreisi (kreisās rokas likums)
      const nob = Math.max(-80, Math.min(80, -F * 60 * Math.min(1, st.t)));
      line(ctx, cx + nob, 30, cx + nob, H - 30, '#d97706', 5);
      if (p.I) arrow(ctx, cx + nob + 14, H / 2 + 30 * Math.sign(p.I), cx + nob + 14, H / 2 - 30 * Math.sign(p.I), c.warn, 2);
      if (F) arrow(ctx, cx + nob, H / 2, cx + nob - Math.sign(F) * (20 + Math.abs(F) * 60), H / 2, c.good, 4);
      text(ctx, `F = B·I·l = ${fmt(p.B)} · ${fmt(Math.abs(p.I))} · ${l} = ${fmt(+Math.abs(F).toFixed(2))} N`, 16, 22, c.text, 13);
      text(ctx, 'mainot strāvas virzienu, spēks maina virzienu', 16, 42, c.muted, 11);
      return;
    }
    // pozitīvs lādiņš ar ātrumu pa labi; spēks uz centru – riņķa kustība
    const r = 25 + (p.v / 100 / p.B) * 50;
    const cx = W / 2,
      cy = H / 2;
    ctx.strokeStyle = c.accent;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    const fi = -st.t * (p.v / 100) * 4 * (60 / r) + Math.PI / 2;
    const x = cx + r * Math.cos(fi),
      y = cy + r * Math.sin(fi);
    dot(ctx, x, y, 8, c.bad);
    text(ctx, '+', x, y + 4, '#fff', 11, 'center');
    arrow(ctx, x, y, x + 30 * Math.sin(fi), y - 30 * Math.cos(fi), c.text, 2);
    arrow(ctx, x, y, x - 24 * Math.cos(fi), y - 24 * Math.sin(fi), c.good, 3);
    text(ctx, 'v', x + 34 * Math.sin(fi), y - 34 * Math.cos(fi), c.text, 11, 'center');
    text(ctx, 'Lorenca spēks vērsts uz centru → daļiņa riņķo', 16, 22, c.text, 13);
    text(ctx, 'r = m·v / (q·B): lielāks ātrums → lielāks riņķis; stiprāks lauks → mazāks', 16, 42, c.muted, 11);
  },
  read: (p) =>
    p.rez === 'ampers'
      ? [['Ampēra spēks', `${fmt(+Math.abs(p.B * p.I * 0.2).toFixed(2))} N (l = 0,2 m)`]]
      : [['Riņķa rādiuss', 'r ~ v / B']],
};
export default sim;
