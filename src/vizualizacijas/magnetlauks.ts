import type { Palette, SimDef } from '../types';
import { arrow, dot, line, text } from '../simulacijas/zimet';

// Magnētiskais lauks: stieņa magnēts ar kompasiem, taisns vads ar strāvu (labās rokas likums) un spole.
// Kompasa adata nostājas pa lauka līniju, ziemeļgals rāda lauka virzienu.

type Avots = [number, number, number, number]; // x, y, Bx, By (dipola vai vada lauka aprēķinam)

/** Lauka virziens punktā (x, y) ekrāna pikseļos. */
function lauks(p: any, W: number, H: number, x: number, y: number): [number, number] {
  const cx = W / 2,
    cy = H / 2;
  if (p.rez === 'vads') {
    // vads perpendikulāri ekrānam; līnijas – riņķi; virziens pēc strāvas
    const dx = x - cx,
      dy = y - cy,
      r2 = dx * dx + dy * dy + 1;
    const s = p.I === 'uz' ? -1 : 1; // strāva pret mums → pretēji pulksteņrādītājam (ekrānā y uz leju)
    return [(-dy / r2) * s, (dx / r2) * s];
  }
  // magnēts vai spole: divi "poli" (N pa labi) – kā divu pretēju lādiņu lauks
  const pol: Avots[] = [
    [cx + 60, cy, 1, 0],
    [cx - 60, cy, -1, 0],
  ];
  let bx = 0,
    by = 0;
  for (const [px, py, q] of pol) {
    const dx = x - px,
      dy = y - py,
      r3 = (dx * dx + dy * dy + 50) ** 1.5;
    bx += (q * dx) / r3;
    by += (q * dy) / r3;
  }
  return [bx, by];
}

const sim: SimDef = {
  id: 'magnetlauks',
  icon: '',
  title: 'Magnētiskais lauks',
  desc: '',
  theory: '',
  isStatic: true,
  params: [
    {
      id: 'rez',
      type: 'select',
      label: 'Lauka avots',
      options: [
        ['magnets', 'Stieņa magnēts'],
        ['vads', 'Vads ar strāvu'],
        ['spole', 'Spole (elektromagnēts)'],
      ],
      value: 'magnets',
    },
    {
      id: 'I',
      type: 'select',
      label: 'Strāvas virziens vadā',
      options: [
        ['uz', 'Pret mums (•)'],
        ['no', 'Prom no mums (×)'],
      ],
      value: 'uz',
    },
  ],
  reset: () => ({}),
  step() {},
  draw(ctx, W, H, p, _st, c: Palette) {
    const cx = W / 2,
      cy = H / 2;
    // kompasu režģis
    for (let x = 30; x < W; x += 44)
      for (let y = 22; y < H; y += 40) {
        if (p.rez !== 'vads' && Math.abs(x - cx) < 75 && Math.abs(y - cy) < 22) continue;
        const [bx, by] = lauks(p, W, H, x, y);
        const m = Math.hypot(bx, by) || 1;
        const ux = (bx / m) * 11,
          uy = (by / m) * 11;
        line(ctx, x - ux, y - uy, x, y, '#94a3b8', 3);
        line(ctx, x, y, x + ux, y + uy, '#ef4444', 3);
        dot(ctx, x, y, 1.5, c.text);
      }
    if (p.rez === 'magnets') {
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(cx - 70, cy - 16, 70, 32);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(cx, cy - 16, 70, 32);
      text(ctx, 'S', cx - 35, cy + 5, '#fff', 15, 'center');
      text(ctx, 'N', cx + 35, cy + 5, '#fff', 15, 'center');
      text(ctx, 'lauka līnijas iziet no N un ieiet S', 16, H - 10, c.muted, 11);
    } else if (p.rez === 'spole') {
      for (let k = 0; k < 7; k++) {
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(cx - 54 + k * 18, cy, 6, 20, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      arrow(ctx, cx - 90, cy + 30, cx - 70, cy + 30, c.warn, 2);
      text(ctx, 'spoles lauks kā stieņa magnētam; N – labajā pusē', 16, H - 10, c.muted, 11);
    } else {
      dot(ctx, cx, cy, 10, '#d97706');
      text(ctx, p.I === 'uz' ? '•' : '×', cx, cy + 5, '#000', 16, 'center');
      text(ctx, 'labās rokas likums: īkšķis – strāva, pirksti – lauka līnijas', 16, H - 10, c.muted, 11);
    }
    text(ctx, 'kompasa sarkanais gals = ziemeļpols', W - 16, 14, c.muted, 10, 'right');
  },
  read: (p) => [['Lauka līnijas', p.rez === 'vads' ? 'riņķi ap vadu' : 'no N uz S ārpusē']],
};
export default sim;
