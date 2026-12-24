import type { Palette, SimDef } from '../types';
import { dot, text } from '../simulacijas/zimet';

// Kvarki: protons = uud, neitrons = udd, pi mezoni – kvarks + antikvarks. Lādiņu summa dod daļiņas lādiņu.

const KV: Record<string, [string, number, string]> = {
  u: ['u (augšējais)', 2 / 3, '#ef4444'],
  d: ['d (apakšējais)', -1 / 3, '#3b82f6'],
  s: ['s (dīvainais)', -1 / 3, '#22c55e'],
  au: ['ū (anti-u)', -2 / 3, '#fca5a5'],
  ad: ['đ (anti-d)', 1 / 3, '#93c5fd'],
};
const DAL: Record<string, [string, string[]]> = {
  protons: ['Protons', ['u', 'u', 'd']],
  neitrons: ['Neitrons', ['u', 'd', 'd']],
  pi_plus: ['π⁺ mezons', ['u', 'ad']],
  pi_minus: ['π⁻ mezons', ['d', 'au']],
  lambda: ['Λ barions', ['u', 'd', 's']],
};
const dala = (x: number) =>
  Math.abs(x) < 1e-9
    ? '0'
    : Math.abs(Math.abs(x) - 1) < 1e-9
      ? x > 0
        ? '+1'
        : '−1'
      : `${x > 0 ? '+' : '−'}${Math.round(Math.abs(x) * 3)}/3`;

const sim: SimDef<{ t: number }> = {
  id: 'kvarki',
  icon: '',
  title: 'Kvarki',
  desc: '',
  theory: '',
  params: [{ id: 'd', type: 'select', label: 'Daļiņa', options: Object.entries(DAL).map(([k, v]) => [k, v[0]]), value: 'protons' }],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  draw(ctx, _W, H, p, st, c: Palette) {
    const [nos, sast] = DAL[p.d];
    const cx = 150,
      cy = H / 2;
    ctx.fillStyle = 'rgba(167,139,250,0.12)';
    ctx.beginPath();
    ctx.arc(cx, cy, 85, 0, Math.PI * 2);
    ctx.fill();
    sast.forEach((k, i) => {
      const a = (i / sast.length) * Math.PI * 2 + st.t * 0.8;
      const x = cx + 40 * Math.cos(a),
        y = cy + 40 * Math.sin(a);
      dot(ctx, x, y, 18, KV[k][2]);
      text(ctx, k.startsWith('a') ? `${k[1]}̄` : k, x, y + 5, '#fff', 14, 'center');
    });
    const Q = sast.reduce((s, k) => s + KV[k][1], 0);
    text(ctx, nos, 300, 50, c.text, 16);
    sast.forEach((k, i) => text(ctx, `${KV[k][0]}: ${dala(KV[k][1])}`, 300, 80 + i * 20, KV[k][2], 12));
    text(ctx, `kopējais lādiņš: ${dala(Q)} e`, 300, 90 + sast.length * 20, c.accent, 14);
    text(ctx, sast.length === 3 ? 'barions: 3 kvarki' : 'mezons: kvarks + antikvarks', 300, 114 + sast.length * 20, c.muted, 12);
  },
  read: (p) => [['Lādiņš', `${dala(DAL[p.d][1].reduce((s, k) => s + KV[k][1], 0))} e`]],
};
export default sim;
