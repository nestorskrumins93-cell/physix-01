import type { Palette, SimDef } from '../types';
import { arrow, line, text } from '../simulacijas/zimet';

// Elektromotors: uz rāmja malām ar strāvu darbojas pretēji vērsti Ampēra spēki – rodas griezes moments;
// kolektors ik pusapgriezienu maina strāvas virzienu, lai rāmis grieztos vienā virzienā.

const sim: SimDef<{ fi: number; w: number }> = {
  id: 'elektromotors',
  icon: '',
  title: 'Elektromotors',
  desc: '',
  theory: '',
  params: [
    { id: 'U', label: 'Spriegums', unit: 'V', min: 0, max: 12, step: 1, value: 6 },
    {
      id: 'kol',
      type: 'select',
      label: 'Kolektors',
      options: [
        ['ir', 'Ar kolektoru'],
        ['nav', 'Bez kolektora'],
      ],
      value: 'ir',
    },
  ],
  reset: () => ({ fi: 0.3, w: 0 }),
  step(st, p, dt) {
    // moments ~ U·sin(fi); bez kolektora tas maina zīmi un rāmis tikai šūpojas
    const zime = p.kol === 'ir' ? Math.sign(Math.sin(st.fi)) || 1 : 1;
    st.w += (p.U * 0.6 * Math.sin(st.fi) * zime - st.w * 0.6) * dt;
    st.fi += st.w * dt;
  },
  draw(ctx, W, H, p, st, c: Palette) {
    const cx = W * 0.4,
      cy = H / 2;
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(cx - 150, cy - 50, 30, 100);
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(cx + 120, cy - 50, 30, 100);
    text(ctx, 'N', cx - 135, cy + 5, '#fff', 14, 'center');
    text(ctx, 'S', cx + 135, cy + 5, '#fff', 14, 'center');
    // rāmis skatā no augšas: līnija, kas griežas
    const r = 80;
    const x1 = cx + r * Math.cos(st.fi),
      y1 = cy + r * Math.sin(st.fi) * 0.5;
    const x2 = cx - r * Math.cos(st.fi),
      y2 = cy - r * Math.sin(st.fi) * 0.5;
    line(ctx, x1, y1, x2, y2, '#d97706', 5);
    // spēki uz malām: vienmēr vertikāli (lauks horizontāls)
    const zime = (p.kol === 'ir' ? Math.sign(Math.sin(st.fi)) || 1 : 1) * Math.sign(p.U);
    if (p.U) {
      arrow(ctx, x1, y1, x1, y1 - 30 * zime, c.good, 3);
      arrow(ctx, x2, y2, x2, y2 + 30 * zime, c.good, 3);
    }
    text(
      ctx,
      p.kol === 'ir' ? 'kolektors maina strāvu – rāmis griežas vienā virzienā' : 'bez kolektora rāmis tikai iešūpojas un apstājas',
      16,
      22,
      c.text,
      13,
    );
    text(ctx, `apgriezieni: ${Math.floor(Math.abs(st.fi) / (2 * Math.PI))}`, W - 16, H - 10, c.muted, 12, 'right');
  },
  read: (p) => [['Ātrums', p.U ? 'pieaug ar spriegumu' : 'motors stāv']],
};
export default sim;
