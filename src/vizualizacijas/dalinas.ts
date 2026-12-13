import type { Palette, SimDef } from '../types';
import { dot, rnd, text } from '../simulacijas/zimet';

// Vielas daļiņas: jo augstāka temperatūra, jo ātrāk tās kustas; agregātstāvoklis nosaka, cik brīvi.

const sim: SimDef<{ t: number }> = {
  id: 'dalinas',
  icon: '',
  title: 'Daļiņas un temperatūra',
  desc: '',
  theory: '',
  params: [
    { id: 'T', label: 'Temperatūra', unit: '°C', min: -50, max: 150, step: 1, value: 20 },
    {
      id: 'st',
      type: 'select',
      label: 'Viela',
      options: [
        ['auto', 'Ūdens (stāvoklis pēc temperatūras)'],
        ['ciets', 'Ciets ķermenis'],
        ['gaze', 'Gāze'],
      ],
      value: 'auto',
    },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  draw(ctx, W, H, p, st, c: Palette) {
    const stav = p.st === 'auto' ? (p.T <= 0 ? 'ciets' : p.T < 100 ? 'skidrs' : 'gaze') : p.st;
    const atr = Math.sqrt(Math.max(1, p.T + 273) / 293); // ātrums ~ √T
    const bx = 30,
      by = 30,
      bw = W * 0.55,
      bh = H - 60;
    ctx.strokeStyle = c.text;
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, bw, bh);
    const kr = p.T < 0 ? '#60a5fa' : p.T < 60 ? '#a78bfa' : '#f87171';
    for (let i = 0; i < 48; i++) {
      let x: number, y: number;
      if (stav === 'ciets') {
        // režģis, daļiņas trīc vietā
        x = bx + 40 + (i % 8) * 22 + Math.sin(st.t * 20 * atr + i) * 2 * atr;
        y = by + bh - 20 - Math.floor(i / 8) * 22 + Math.cos(st.t * 17 * atr + i) * 2 * atr;
      } else if (stav === 'skidrs') {
        // cieši kopā, bet slīd viena gar otru apakšā
        x = bx + 10 + ((((rnd(i) * (bw - 20) + st.t * 25 * atr * (rnd(i + 5) - 0.5)) % (bw - 20)) + bw - 20) % (bw - 20));
        y = by + bh * 0.45 + rnd(i + 9) * (bh * 0.5) + Math.sin(st.t * 3 + i) * 4;
      } else {
        // brīvi lido pa visu trauku un atsitas pret sienām
        const px = rnd(i) * (bw - 20) + st.t * 90 * atr * (rnd(i + 1) - 0.5);
        const py = rnd(i + 2) * (bh - 20) + st.t * 90 * atr * (rnd(i + 3) - 0.5);
        const m = (v: number, L: number) => {
          const r = ((v % (2 * L)) + 2 * L) % (2 * L);
          return r > L ? 2 * L - r : r;
        };
        x = bx + 10 + m(px, bw - 20);
        y = by + 10 + m(py, bh - 20);
      }
      dot(ctx, x, y, 6, kr);
    }
    const nos =
      stav === 'ciets'
        ? 'ciets: daļiņas svārstās ap vietu'
        : stav === 'skidrs'
          ? 'šķidrs: daļiņas cieši kopā, bet pārvietojas'
          : 'gāze: daļiņas brīvi lido';
    text(ctx, `${p.T} °C`, bx + bw + 30, 60, c.text, 22);
    text(ctx, nos, bx + bw + 30, 92, c.muted, 12);
    text(ctx, 'augstāka temperatūra →', bx + bw + 30, 130, c.muted, 12);
    text(ctx, 'ātrāka daļiņu kustība', bx + bw + 30, 148, c.muted, 12);
    text(ctx, `T = ${p.T + 273} K`, bx + bw + 30, 186, c.accent, 14);
  },
  read: (p) => [['Absolūtā temperatūra', `${p.T + 273} K`]],
};
export default sim;
