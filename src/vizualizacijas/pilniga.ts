import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { arrow, line, text } from '../simulacijas/zimet';

// Pilnīgā iekšējā atstarošanās: stars no optiski blīvākas vides; ja α > robežleņķis (sin α₀ = 1/n), tas neiziet gaisā.

const RAD = Math.PI / 180;
const VIDES: Record<string, [string, number]> = { udens: ['Ūdens', 1.33], stikls: ['Stikls', 1.5], dimants: ['Dimants', 2.42] };

const sim: SimDef<{ t: number }> = {
  id: 'pilniga',
  icon: '',
  title: 'Pilnīgā iekšējā atstarošanās',
  desc: '',
  theory: '',
  params: [
    {
      id: 'rez',
      type: 'select',
      label: 'Režīms',
      options: [
        ['robeza', 'Stars uz robežas'],
        ['skiedra', 'Optiskā šķiedra'],
      ],
      value: 'robeza',
    },
    { id: 'a', label: 'Krišanas leņķis α', unit: '°', min: 0, max: 89, step: 1, value: 50 },
    {
      id: 'vide',
      type: 'select',
      label: 'Vide',
      options: Object.entries(VIDES).map(([k, v]) => [k, `${v[0]} (n = ${v[1]})`]),
      value: 'stikls',
    },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  isIdle: (_st, p) => p.rez === 'robeza',
  draw(ctx, W, H, p, st, c: Palette) {
    const n = VIDES[p.vide][1];
    const a0 = Math.asin(1 / n) / RAD;
    if (p.rez === 'skiedra') {
      // stars atsitas no šķiedras sienām un nonāk otrā galā
      const y0 = H / 2 - 30,
        y1 = H / 2 + 30;
      ctx.fillStyle = 'rgba(96,165,250,0.2)';
      ctx.fillRect(20, y0, W - 40, y1 - y0);
      line(ctx, 20, y0, W - 20, y0, c.accent, 2);
      line(ctx, 20, y1, W - 20, y1, c.accent, 2);
      // atsitiena punkti: starp sienām stars noiet 60·tan(α) pa garumu
      const solis = 60 * Math.tan(Math.max(p.a, a0 + 2) * RAD);
      const pts: [number, number][] = [[20, H / 2]];
      for (let x = 20 + solis / 2, k = 0; x < W - 20; x += solis, k++) pts.push([x, k % 2 ? y1 : y0]);
      const lidz = 20 + ((st.t * 200) % (W + 100)); // stars "aug" gar šķiedru
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(...pts[0]);
      for (let i = 1; i < pts.length; i++) {
        const [xa, ya] = pts[i - 1],
          [xb, yb] = pts[i];
        if (xb <= lidz) ctx.lineTo(xb, yb);
        else {
          ctx.lineTo(lidz, ya + ((yb - ya) * (lidz - xa)) / (xb - xa));
          break;
        }
      }
      ctx.stroke();
      text(ctx, `Gaisma iet pa šķiedru, atstarojoties no sienām (α > ${fmt(+a0.toFixed(1))}°)`, W / 2, 24, c.text, 13, 'center');
      return;
    }
    const cx = W / 2,
      cy = H / 2 - 10,
      R = 110;
    ctx.fillStyle = 'rgba(96,165,250,0.18)';
    ctx.fillRect(0, cy, W, H - cy);
    line(ctx, 0, cy, W, cy, c.border, 1);
    ctx.setLineDash([4, 4]);
    line(ctx, cx, cy - R, cx, cy + R, c.muted, 1);
    ctx.setLineDash([]);
    const a = p.a * RAD;
    arrow(ctx, cx - R * Math.sin(a), cy + R * Math.cos(a), cx, cy, '#facc15', 3);
    const sinb = n * Math.sin(a);
    const pilna = sinb >= 1;
    // daļa vienmēr atstarojas; pēc robežleņķa – visa
    ctx.globalAlpha = pilna ? 1 : 0.35;
    arrow(ctx, cx, cy, cx + R * Math.sin(a), cy + R * Math.cos(a), '#fb923c', 3);
    ctx.globalAlpha = 1;
    if (!pilna) {
      const b = Math.asin(sinb);
      arrow(ctx, cx, cy, cx + R * Math.sin(b), cy - R * Math.cos(b), '#facc15', 3);
      text(ctx, `β = ${fmt(+(b / RAD).toFixed(1))}°`, cx + 40, cy - 60, c.text, 12);
    }
    text(ctx, 'gaiss (n = 1)', 16, cy - 12, c.muted, 12);
    text(ctx, `${VIDES[p.vide][0].toLowerCase()} (n = ${n})`, 16, cy + 22, c.muted, 12);
    text(ctx, `robežleņķis α₀ = arcsin(1/n) = ${fmt(+a0.toFixed(1))}°`, W - 16, H - 14, c.accent, 12, 'right');
    text(
      ctx,
      pilna ? 'Pilnīgā iekšējā atstarošanās – gaisma neiziet!' : 'Stars lūst un daļēji atstarojas',
      16,
      22,
      pilna ? c.warn : c.text,
      13,
    );
  },
  read: (p) => [['Robežleņķis', `${fmt(+(Math.asin(1 / VIDES[p.vide][1]) / RAD).toFixed(1))}°`]],
};
export default sim;
