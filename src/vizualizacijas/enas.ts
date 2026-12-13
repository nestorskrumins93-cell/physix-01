import type { Palette, SimDef } from '../types';
import { dot, line, text } from '../simulacijas/zimet';

// Ēnas un aptumsumi: gaisma iet taisni, aiz necaurspīdīga ķermeņa rodas ēna (un pusēna, ja avots liels).

const sim: SimDef<{ t: number }> = {
  id: 'enas',
  icon: '',
  title: 'Ēnas un aptumsumi',
  desc: '',
  theory: '',
  params: [
    {
      id: 'rez',
      type: 'select',
      label: 'Režīms',
      options: [
        ['ena', 'Ēna uz ekrāna'],
        ['saules', 'Saules aptumsums'],
        ['menesa', 'Mēness aptumsums'],
      ],
      value: 'ena',
    },
    { id: 'avots', label: 'Gaismas avota izmērs', unit: 'px', min: 0, max: 40, step: 2, value: 16 },
    { id: 'x', label: 'Šķēršļa attālums', unit: '%', min: 20, max: 80, step: 1, value: 45 },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  isIdle: (_st, p) => p.rez === 'ena',
  draw(ctx, W, H, p, st, c: Palette) {
    const y = H / 2;
    if (p.rez !== 'ena') {
      // Saule pa kreisi, Zeme un Mēness kustas
      const saules = p.rez === 'saules';
      dot(ctx, 40, y, 34, '#fde047');
      const zx = W - 120;
      const a = Math.sin(st.t * 0.5) * 0.35;
      const [mx, my] = saules ? [zx - 90, y + 140 * Math.sin(a)] : [zx + 70, y + 140 * Math.sin(a)];
      const aizsedz = saules ? mx : zx; // kurš ķermenis met ēnu
      // ēnas konuss no aizsedzošā ķermeņa
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      const r = saules ? 10 : 30;
      const yA = saules ? my : y;
      ctx.moveTo(aizsedz, yA - r);
      ctx.lineTo(W, yA - r * 0.4);
      ctx.lineTo(W, yA + r * 0.4);
      ctx.lineTo(aizsedz, yA + r);
      ctx.fill();
      dot(ctx, zx, y, 30, '#3b82f6');
      dot(ctx, mx, my, 10, '#cbd5e1');
      const iekša = Math.abs(my - y) < 30;
      text(ctx, 'Saule', 40, y + 52, c.text, 12, 'center');
      text(ctx, 'Zeme', zx, y + 46, c.text, 12, 'center');
      text(ctx, 'Mēness', mx, my - 16, c.text, 11, 'center');
      text(
        ctx,
        iekša ? (saules ? 'Mēness ēna krīt uz Zemes – Saules aptumsums' : 'Mēness Zemes ēnā – Mēness aptumsums') : 'aptumsuma nav',
        W / 2,
        22,
        iekša ? c.warn : c.muted,
        13,
        'center',
      );
      return;
    }
    const sx = 40,
      ex = W - 40,
      ox = sx + ((ex - sx) * p.x) / 100,
      oh = 34;
    ctx.fillStyle = 'rgba(253,224,71,0.08)';
    ctx.fillRect(sx, 0, ex - sx, H);
    // pilnā ēna (neviens avota punkts neredz ekrānu) un pusēna
    const s1 = y - p.avots / 2,
      s2 = y + p.avots / 2;
    const proj = (sy: number, my: number) => sy + ((my - sy) * (ex - sx)) / (ox - sx);
    const enaA = proj(s2, y - oh),
      enaB = proj(s1, y + oh),
      pusA = proj(s1, y - oh),
      pusB = proj(s2, y + oh);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(ex - 6, pusA, 12, pusB - pusA);
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    if (enaB > enaA) ctx.fillRect(ex - 6, enaA, 12, enaB - enaA);
    for (const [a, b] of [
      [s1, y - oh],
      [s2, y + oh],
      [s2, y - oh],
      [s1, y + oh],
    ])
      line(ctx, sx, a, ex, proj(a, b), 'rgba(250,204,21,0.6)', 1);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(sx - 4, s1 - 2, 8, p.avots + 4);
    ctx.fillStyle = c.muted;
    ctx.fillRect(ox - 4, y - oh, 8, 2 * oh);
    line(ctx, ex, 10, ex, H - 10, c.text, 2);
    text(ctx, p.avots < 2 ? 'punktveida avots: asa ēna' : 'liels avots: ēna + pusēna', W / 2, 20, c.text, 13, 'center');
  },
  read: (p) => [['Ēna', p.rez !== 'ena' ? '—' : p.avots < 2 ? 'tikai ēna' : 'ēna un pusēna']],
};
export default sim;
