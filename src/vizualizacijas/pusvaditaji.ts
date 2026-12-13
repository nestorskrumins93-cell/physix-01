import type { Palette, SimDef } from '../types';
import { dot, rnd, text } from '../simulacijas/zimet';

// Pusvadītāji: tīrā silīcijā lādiņnesēji rodas no siltuma un gaismas; fosfors dod brīvus elektronus (n tips),
// bors – caurumus (p tips). p–n pāreja (diode) laiž strāvu tikai vienā virzienā.

const sim: SimDef<{ t: number }> = {
  id: 'pusvaditaji',
  icon: '',
  title: 'Pusvadītāji',
  desc: '',
  theory: '',
  params: [
    {
      id: 'rez',
      type: 'select',
      label: 'Paraugs',
      options: [
        ['tirs', 'Tīrs silīcijs'],
        ['n', 'n tips (+ fosfors)'],
        ['p', 'p tips (+ bors)'],
        ['diode', 'Diode (p–n pāreja)'],
      ],
      value: 'diode',
    },
    { id: 'T', label: 'Temperatūra / apgaismojums', unit: '%', min: 0, max: 100, step: 5, value: 40 },
    {
      id: 'virz',
      type: 'select',
      label: 'Diodes pieslēgums',
      options: [
        ['tiess', 'Caurlaides virzienā'],
        ['sprost', 'Sprostvirzienā'],
      ],
      value: 'tiess',
    },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  draw(ctx, W, H, p, st, c: Palette) {
    const x0 = 40,
      x1 = W - 40,
      y0 = 40,
      y1 = H - 50,
      gar = x1 - x0;
    // silīcija režģis
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 4; j++) dot(ctx, x0 + 20 + i * ((gar - 40) / 9), y0 + 20 + j * ((y1 - y0 - 40) / 3), 7, '#64748b');
    const iet = (i: number, atr: number) => x0 + ((((rnd(i) * gar + st.t * atr * 50) % gar) + gar) % gar);
    const y = (i: number) => y0 + 8 + rnd(i + 77) * (y1 - y0 - 16);
    const el = (i: number, x: number) => dot(ctx, x, y(i), 3.5, c.accent);
    const cau = (i: number, x: number) => {
      ctx.strokeStyle = c.bad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y(i), 4, 0, Math.PI * 2);
      ctx.stroke();
    };
    if (p.rez === 'diode') {
      const mid = (x0 + x1) / 2;
      ctx.fillStyle = 'rgba(239,68,68,0.08)';
      ctx.fillRect(x0, y0, mid - x0, y1 - y0);
      ctx.fillStyle = 'rgba(96,165,250,0.08)';
      ctx.fillRect(mid, y0, x1 - mid, y1 - y0);
      text(ctx, 'p', x0 + 10, y1 + 18, c.bad, 14);
      text(ctx, 'n', x1 - 18, y1 + 18, c.accent, 14);
      const tiess = p.virz === 'tiess';
      for (let i = 0; i < 18; i++) {
        if (tiess) {
          // caurumi iet pa labi, elektroni pa kreisi – pāri pārejai
          cau(i, iet(i, 1));
          el(i + 40, iet(i + 40, -1));
        } else {
          // sprostvirzienā lādiņnesēji atvelkas no pārejas – rodas nevadoša josla
          cau(i, x0 + 10 + rnd(i) * (mid - x0 - 60));
          el(i + 40, mid + 50 + rnd(i + 40) * (x1 - mid - 60));
        }
      }
      if (!tiess) {
        ctx.fillStyle = 'rgba(148,163,184,0.25)';
        ctx.fillRect(mid - 45, y0, 90, y1 - y0);
      }
      text(
        ctx,
        tiess ? 'caurlaides virzienā – strāva plūst' : 'sprostvirzienā – pārejā nav lādiņnesēju, strāvas nav',
        16,
        22,
        tiess ? c.good : c.warn,
        12,
      );
      return;
    }
    const pamata = Math.round((p.T / 100) * 10); // siltums un gaisma rada pārus elektrons–caurums
    const nEl = pamata + (p.rez === 'n' ? 20 : 0),
      nCau = pamata + (p.rez === 'p' ? 20 : 0);
    for (let i = 0; i < nEl; i++) el(i, iet(i, 0.8));
    for (let i = 0; i < nCau; i++) cau(i + 200, iet(i + 200, -0.5));
    const apr = {
      tirs: 'tīrs: maz lādiņnesēju; silda vai apgaismo – to kļūst vairāk',
      n: 'n tips: galvenie lādiņnesēji – elektroni',
      p: 'p tips: galvenie lādiņnesēji – caurumi (○)',
    }[p.rez as 'tirs' | 'n' | 'p'];
    text(ctx, apr, 16, 22, c.text, 12);
  },
  read: (p) => [['Pretestība', p.rez === 'diode' ? (p.virz === 'tiess' ? 'maza' : 'ļoti liela') : 'samazinās, sildot vai apgaismojot']],
};
export default sim;
