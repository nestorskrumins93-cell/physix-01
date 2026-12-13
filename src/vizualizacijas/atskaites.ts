import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { arrow, dot, line, text } from '../simulacijas/zimet';

// Kustības relativitāte: pasažieris iet pa vagonu; attiecībā pret vagonu un pret zemi viņa ātrums atšķiras:
// v_zeme = v_vilciens + v_pasažieris.

const sim: SimDef<{ t: number }> = {
  id: 'atskaites',
  icon: '',
  title: 'Atskaites sistēma',
  desc: '',
  theory: '',
  params: [
    { id: 'vv', label: 'Vilciena ātrums', unit: 'm/s', min: 0, max: 20, step: 1, value: 10 },
    { id: 'vp', label: 'Pasažiera ātrums vagonā', unit: 'm/s', min: -3, max: 3, step: 0.5, value: 1.5 },
    {
      id: 'sist',
      type: 'select',
      label: 'Skatītājs',
      options: [
        ['zeme', 'Stāv uz perona'],
        ['vilciens', 'Sēž vilcienā'],
      ],
      value: 'zeme',
    },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  isIdle: (st) => st.t > 6,
  draw(ctx, W, H, p, st, c: Palette) {
    const m = 4; // px uz metru
    const vilc = p.sist === 'zeme' ? p.vv : 0;
    const zeme = p.sist === 'zeme' ? 0 : -p.vv;
    const vx = 40 + st.t * vilc * m;
    const y = H / 2 + 30;
    // perons/koki
    for (let k = -2; k < 20; k++) {
      const x = ((((k * 80 + st.t * zeme * m) % (W + 80)) + W + 80) % (W + 80)) - 40;
      line(ctx, x, y + 40, x, y + 10, '#16a34a', 4);
      dot(ctx, x, y + 4, 10, '#16a34a');
    }
    line(ctx, 0, y + 40, W, y + 40, c.muted, 2);
    // vagons
    ctx.fillStyle = 'rgba(96,165,250,0.25)';
    ctx.fillRect(vx, y - 50, 220, 70);
    ctx.strokeStyle = c.accent;
    ctx.strokeRect(vx, y - 50, 220, 70);
    const px = vx + 110 + Math.max(-100, Math.min(100, st.t * p.vp * m * 4));
    dot(ctx, px, y - 22, 9, '#f59e0b');
    line(ctx, px, y - 13, px, y + 10, '#f59e0b', 3);
    const vZeme = p.vv + p.vp;
    const vSkat = p.sist === 'zeme' ? vZeme : p.vp;
    if (vSkat) arrow(ctx, px, y - 40, px + Math.sign(vSkat) * (14 + Math.abs(vSkat) * 3), y - 40, c.good, 2);
    text(ctx, `pasažiera ātrums attiecībā pret ${p.sist === 'zeme' ? 'zemi' : 'vagonu'}: ${fmt(vSkat)} m/s`, 16, 22, c.text, 13);
    text(ctx, `v_zeme = v_vilciens + v_pasažieris = ${fmt(p.vv)} + ${fmt(p.vp)} = ${fmt(vZeme)} m/s`, 16, 42, c.muted, 12);
  },
  read: (p) => [['Ātrums pret zemi', `${fmt(p.vv + p.vp)} m/s`]],
};
export default sim;
