import type { Palette, SimDef } from '../types';
import { dot, rnd, text } from '../simulacijas/zimet';

// α, β un γ starojums: caurspiešanās spēja (papīrs, alumīnijs, svins) un novirze magnētiskajā laukā.

const VEIDI: Record<string, [string, string, number, number]> = {
  // nosaukums, krāsa, kur apstājas (0 papīrs, 1 alumīnijs, 2 svins, 3 iziet cauri daļēji), novirze laukā
  alfa: ['α (hēlija kodoli)', '#f59e0b', 0, -0.4],
  beta: ['β (elektroni)', '#60a5fa', 1, 1],
  gamma: ['γ (fotoni)', '#a78bfa', 2, 0],
};

const sim: SimDef<{ t: number }> = {
  id: 'radioaktivitate',
  icon: '',
  title: 'Radioaktīvais starojums',
  desc: '',
  theory: '',
  params: [
    {
      id: 'v',
      type: 'select',
      label: 'Starojums',
      options: [['visi', 'Visi trīs'], ...Object.entries(VEIDI).map(([k, v]) => [k, v[0]] as [string, string])],
      value: 'visi',
    },
    {
      id: 'rez',
      type: 'select',
      label: 'Eksperiments',
      options: [
        ['skersli', 'Šķēršļi'],
        ['lauks', 'Magnētiskais lauks'],
      ],
      value: 'skersli',
    },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  draw(ctx, W, H, p, st, c: Palette) {
    const veidi = p.v === 'visi' ? Object.keys(VEIDI) : [p.v];
    const sx = 40,
      cy = H / 2;
    ctx.fillStyle = c.muted;
    ctx.fillRect(sx - 20, cy - 20, 24, 40);
    text(ctx, 'avots', sx - 8, cy + 36, c.muted, 10, 'center');
    const xs = [W * 0.4, W * 0.55, W * 0.72];
    if (p.rez === 'skersli') {
      const nos = ['papīrs', 'alumīnijs', 'svins'];
      const kr = ['#f5f5f4', '#cbd5e1', '#475569'];
      xs.forEach((x, i) => {
        ctx.fillStyle = kr[i];
        ctx.fillRect(x, 30, i === 2 ? 26 : i === 1 ? 10 : 4, H - 60);
        text(ctx, nos[i], x + 5, H - 12, c.muted, 10, 'center');
      });
    } else {
      ctx.fillStyle = 'rgba(96,165,250,0.06)';
      ctx.fillRect(xs[0] - 60, 20, W - xs[0] + 40, H - 40);
      for (let x = xs[0] - 40; x < W - 20; x += 36) for (let y = 40; y < H - 30; y += 36) text(ctx, '×', x, y, c.border, 12, 'center');
      text(ctx, 'B (prom no mums)', W - 20, 16, c.muted, 10, 'right');
    }
    veidi.forEach((k, j) => {
      const [, kr, apst, nov] = VEIDI[k];
      for (let i = 0; i < 8; i++) {
        const s = (st.t * 220 + rnd(i + j * 20) * 600) % 600;
        let x = sx + s,
          y = cy + (j - (veidi.length - 1) / 2) * 6 + (rnd(i + 70 + j) - 0.5) * 10;
        if (p.rez === 'skersli') {
          const robeza = xs[apst];
          if (x > robeza) {
            if (k !== 'gamma') continue;
            if (rnd(i + 3) > 0.35) continue; // daļa γ iziet arī cauri svinam
          }
        } else if (x > xs[0] - 60) {
          const dx = x - (xs[0] - 60);
          y += nov * dx * dx * 0.004;
        }
        if (x > W || y < 0 || y > H) continue;
        dot(ctx, x, y, k === 'alfa' ? 4 : 2.5, kr);
      }
      text(ctx, VEIDI[k][0], 16, 22 + j * 16, kr, 12);
    });
    if (p.rez === 'lauks') text(ctx, 'α un β novirzās pretējos virzienos, γ – nenovirzās', W / 2, H - 8, c.text, 11, 'center');
  },
  read: (p) =>
    p.rez === 'skersli'
      ? [['Apstādina', 'α – papīrs, β – alumīnijs, γ – biezs svins']]
      : [['Lādiņš', 'α pozitīvs, β negatīvs, γ bez lādiņa']],
};
export default sim;
