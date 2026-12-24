import type { Palette, SimDef } from '../types';
import { arrow, dot, line, text } from '../simulacijas/zimet';

// Fizikas jomas: piecas kustīgas ainas; izvēlētā parādība iekrāso savu jomu.

const PARADIBAS: [string, string, number][] = [
  ['velosipēds brauc', 'Velosipēds brauc', 0],
  ['ledus kūst', 'Ledus kūst', 1],
  ['pērkons dārd', 'Pērkons dārd', 2],
  ['spuldze spīd', 'Spuldze spīd', 3],
  ['zibens', 'Zibens izlāde', 4],
  ['ūdens vārās', 'Ūdens vārās', 1],
  ['atbalss', 'Atbalss kalnos', 2],
  ['varavīksne', 'Varavīksne', 3],
];
const JOMAS = ['Mehānika', 'Siltums', 'Skaņa', 'Gaisma', 'Elektrība'];

const sim: SimDef<{ t: number }> = {
  id: 'jomas',
  icon: '',
  title: 'Fizikas jomas',
  desc: '',
  theory: '',
  params: [{ id: 'par', type: 'select', label: 'Parādība', options: PARADIBAS.map(([k, v]) => [k, v]), value: 'velosipēds brauc' }],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  draw(ctx, W, _H, p, st, c: Palette) {
    const izv = PARADIBAS.find(([k]) => k === p.par)![2];
    const w = (W - 24) / 5;
    JOMAS.forEach((nos, i) => {
      const x = 12 + i * w,
        cx = x + w / 2,
        cy = 110,
        t = st.t;
      ctx.fillStyle = i === izv ? 'rgba(96,165,250,0.18)' : 'rgba(127,127,127,0.06)';
      ctx.strokeStyle = i === izv ? c.accent : c.border;
      ctx.lineWidth = i === izv ? 2.5 : 1;
      ctx.fillRect(x + 4, 30, w - 8, 170);
      ctx.strokeRect(x + 4, 30, w - 8, 170);
      text(ctx, nos, cx, 222, i === izv ? c.accent : c.text, 13, 'center');
      if (i === 0) {
        // ripo bumba
        const bx = x + 16 + ((t * 40) % (w - 32));
        line(ctx, x + 10, cy + 30, x + w - 10, cy + 30, c.muted, 2);
        dot(ctx, bx, cy + 18, 12, c.warn);
        arrow(ctx, bx + 14, cy - 6, bx + 34, cy - 6, c.good, 2);
      } else if (i === 1) {
        // termometrs kāpj
        const h = 30 + 40 * (0.5 + 0.5 * Math.sin(t));
        ctx.strokeStyle = c.text;
        ctx.strokeRect(cx - 5, cy - 50, 10, 90);
        ctx.fillStyle = c.bad;
        ctx.fillRect(cx - 4, cy + 40 - h, 8, h);
        dot(ctx, cx, cy + 46, 9, c.bad);
      } else if (i === 2) {
        // skaļrunis un viļņu loki
        ctx.fillStyle = c.muted;
        ctx.fillRect(x + 14, cy - 12, 12, 24);
        for (let k = 0; k < 3; k++) {
          const r = 12 + ((t * 30 + k * 18) % 54);
          ctx.strokeStyle = c.text;
          ctx.globalAlpha = 1 - r / 70;
          ctx.beginPath();
          ctx.arc(x + 26, cy, r, -0.7, 0.7);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      } else if (i === 3) {
        // spuldze ar stariem
        dot(ctx, cx, cy - 10, 14, '#fde047');
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4 + t * 0.3,
            r1 = 20 + 4 * Math.sin(t * 4);
          line(
            ctx,
            cx + r1 * Math.cos(a),
            cy - 10 + r1 * Math.sin(a),
            cx + (r1 + 14) * Math.cos(a),
            cy - 10 + (r1 + 14) * Math.sin(a),
            '#facc15',
            2,
          );
        }
      } else {
        // strāva slēgtā ķēdē
        ctx.strokeStyle = c.text;
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 16, cy - 40, w - 32, 80);
        // elektroni iet pa taisnstūra kontūru
        const pw = w - 32,
          per = 2 * (pw + 80);
        for (let k = 0; k < 8; k++) {
          const s = (t * 40 + (k * per) / 8) % per;
          const [px, py] =
            s < pw ? [s, 0] : s < pw + 80 ? [pw, s - pw] : s < 2 * pw + 80 ? [pw - (s - pw - 80), 80] : [0, 80 - (s - 2 * pw - 80)];
          dot(ctx, x + 16 + px, cy - 40 + py, 3, c.accent);
        }
      }
    });
    text(ctx, `${PARADIBAS.find(([k]) => k === p.par)![1]} → ${JOMAS[izv]}`, W / 2, 18, c.text, 14, 'center');
  },
  read: (p) => [['Joma', JOMAS[PARADIBAS.find(([k]) => k === p.par)![2]]]],
};
export default sim;
