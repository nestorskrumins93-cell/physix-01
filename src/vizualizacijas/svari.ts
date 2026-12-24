import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { line, text } from '../simulacijas/zimet';

// Masas mērīšana ar svirsvariem: liek atsvarus, līdz svari ir līdzsvarā.

const PRIEKSMETI: Record<string, [string, number, string]> = {
  abols: ['Ābols', 150, '#ef4444'],
  gramata: ['Grāmata', 420, '#3b82f6'],
  telefons: ['Telefons', 190, '#334155'],
  monetas: ['10 monētas', 75, '#facc15'],
};

const sim: SimDef<{ a: number }> = {
  id: 'svari',
  icon: '',
  title: 'Masas mērīšana',
  desc: '',
  theory: '',
  params: [
    { id: 'pr', type: 'select', label: 'Priekšmets', options: Object.entries(PRIEKSMETI).map(([k, v]) => [k, v[0]]), value: 'abols' },
    { id: 'at', label: 'Atsvari', unit: 'g', min: 0, max: 500, step: 5, value: 100 },
  ],
  reset: () => ({ a: 0 }),
  step(st, p, dt) {
    const m = PRIEKSMETI[p.pr][1];
    const merkis = Math.max(-0.25, Math.min(0.25, (p.at - m) / 200));
    st.a += (merkis - st.a) * Math.min(1, dt * 4);
  },
  isIdle: (st, p) => Math.abs(st.a - Math.max(-0.25, Math.min(0.25, (p.at - PRIEKSMETI[p.pr][1]) / 200))) < 1e-3,
  draw(ctx, W, _H, p, st, c: Palette) {
    const [nos, m, kr] = PRIEKSMETI[p.pr];
    const cx = W / 2,
      cy = 70,
      L = Math.min(150, W * 0.28);
    ctx.fillStyle = c.muted;
    ctx.fillRect(cx - 5, cy, 10, 140);
    ctx.fillRect(cx - 50, cy + 140, 100, 8);
    line(ctx, cx - L * Math.cos(st.a), cy - L * Math.sin(st.a), cx + L * Math.cos(st.a), cy + L * Math.sin(st.a), c.text, 4);
    line(ctx, cx, cy - 10, cx + 40 * Math.sin(st.a), cy + 30, c.bad, 2);
    [-1, 1].forEach((puse) => {
      const x = cx + puse * L * Math.cos(st.a),
        y = cy + puse * L * Math.sin(st.a);
      line(ctx, x, y, x, y + 50, c.muted, 1);
      line(ctx, x - 40, y + 50, x + 40, y + 50, c.text, 3);
      if (puse < 0) {
        ctx.fillStyle = kr;
        ctx.beginPath();
        ctx.arc(x, y + 34, 15, 0, Math.PI * 2);
        ctx.fill();
        text(ctx, nos, x, y + 72, c.text, 12, 'center');
      } else {
        const n = Math.ceil(p.at / 50);
        for (let i = 0; i < Math.min(n, 10); i++) {
          ctx.fillStyle = '#b8860b';
          ctx.fillRect(x - 30 + (i % 5) * 12, y + 40 - Math.floor(i / 5) * 12, 10, 10);
        }
        text(ctx, `${p.at} g`, x, y + 72, c.text, 12, 'center');
      }
    });
    const ok = p.at === m;
    text(
      ctx,
      ok ? `Līdzsvars! m = ${m} g` : p.at < m ? 'Pieliec atsvarus' : 'Par daudz atsvaru',
      cx,
      24,
      ok ? c.good : c.text,
      15,
      'center',
    );
  },
  read: (p) => [['Starpība', `${fmt(p.at - PRIEKSMETI[p.pr][1])} g`]],
};
export default sim;
