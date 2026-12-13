import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { line, text } from '../simulacijas/zimet';

// Atjaunojamie energoresursi: vēja turbīnas jauda ~ v³, saules paneļu jauda ~ laukums·apstarojums,
// HES jauda P = η·ρ·g·Q·h.

const jauda = (p: any) => {
  if (p.av === 'vejs') return 0.4 * 0.5 * 1.2 * Math.PI * 40 ** 2 * p.x ** 3; // rotora rādiuss 40 m
  if (p.av === 'saule') return 0.2 * 800 * p.x * 10; // 10·x m² paneļu, 800 W/m², η = 20%
  return 0.9 * 1000 * 9.8 * p.x * 10 * 12; // HES: Q = 10·x m³/s, h = 12 m
};
// pārbaude: vējš 10 m/s → ap 1,2 MW
console.assert(Math.abs(jauda({ av: 'vejs', x: 10 }) - 1.206e6) < 1e4);
const MW = (w: number) => (w >= 1e6 ? `${fmt(+(w / 1e6).toFixed(2))} MW` : `${fmt(Math.round(w / 1000))} kW`);

const sim: SimDef<{ t: number }> = {
  id: 'atjaunojamie',
  icon: '',
  title: 'Atjaunojamā enerģija',
  desc: '',
  theory: '',
  params: [
    {
      id: 'av',
      type: 'select',
      label: 'Avots',
      options: [
        ['vejs', 'Vēja turbīna (x = vēja ātrums, m/s)'],
        ['saule', 'Saules paneļi (x·10 m²)'],
        ['hes', 'HES (x·10 m³/s ūdens)'],
      ],
      value: 'vejs',
    },
    { id: 'x', label: 'x', unit: '', min: 1, max: 25, step: 1, value: 8 },
  ],
  reset: () => ({ t: 0 }),
  step(st, p, dt) {
    st.t += dt * (p.av === 'vejs' ? p.x / 5 : 1);
  },
  draw(ctx, W, H, p, st, c: Palette) {
    const cx = W * 0.3,
      cy = H / 2;
    if (p.av === 'vejs') {
      line(ctx, cx, cy, cx, H - 10, c.muted, 6);
      for (let k = 0; k < 3; k++) {
        const a = st.t + (k * 2 * Math.PI) / 3;
        line(ctx, cx, cy, cx + 80 * Math.cos(a), cy + 80 * Math.sin(a), c.text, 5);
      }
      text(ctx, 'jauda ~ v³: divreiz stiprāks vējš → 8 reizes vairāk enerģijas', 16, 22, c.text, 12);
    } else if (p.av === 'saule') {
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(40, 40, 22, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < Math.min(p.x, 12); i++) {
        ctx.fillStyle = '#1e3a8a';
        ctx.fillRect(cx - 120 + (i % 6) * 42, cy + Math.floor(i / 6) * 34, 38, 28);
      }
      text(ctx, 'saules paneļu jauda ~ laukums (η ≈ 20%)', 16, H - 10, c.text, 12);
    } else {
      ctx.fillStyle = 'rgba(59,130,246,0.5)';
      ctx.fillRect(cx - 140, cy - 40, 100, H - cy + 30);
      ctx.fillStyle = c.muted;
      ctx.fillRect(cx - 40, cy - 60, 20, H - cy + 50);
      for (let i = 0; i < 6; i++) {
        const k = (st.t * 0.6 + i / 6) % 1;
        ctx.fillStyle = 'rgba(59,130,246,0.7)';
        ctx.fillRect(cx - 20 + k * 120, H - 30 - Math.sin(k * 3) * 6, 12, 8);
      }
      text(ctx, 'P = η·ρ·g·Q·h (augstums 12 m)', 16, 22, c.text, 12);
    }
    const P = jauda(p);
    text(ctx, `P ≈ ${MW(P)}`, W * 0.62, H / 2, c.accent, 20);
    text(ctx, `apgādā ~${fmt(Math.round(P / 500))} mājsaimniecības (vid. 0,5 kW)`, W * 0.62, H / 2 + 26, c.muted, 12);
  },
  read: (p) => [['Jauda', MW(jauda(p))]],
};
export default sim;
