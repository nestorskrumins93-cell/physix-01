import type { Palette, SimDef } from '../types';
import { line, rnd, text } from '../simulacijas/zimet';

// Feromagnētiķa domēni: ārējā laukā domēni pagriežas pa lauku un viela magnetizējas;
// virs Kirī temperatūras siltumkustība izjauc kārtību un feromagnētiskās īpašības izzūd.

const sim: SimDef<{ t: number }> = {
  id: 'domeni',
  icon: '',
  title: 'Magnētiskie domēni',
  desc: '',
  theory: '',
  params: [
    { id: 'B', label: 'Ārējais lauks', unit: '%', min: 0, max: 100, step: 5, value: 40 },
    { id: 'T', label: 'Temperatūra', unit: '°C', min: 20, max: 1000, step: 10, value: 20 },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  draw(ctx, W, H, p, st, c: Palette) {
    const kiri = 770; // dzelzs
    const karsts = p.T >= kiri;
    const x0 = 30,
      y0 = 30,
      n = 7,
      sz = Math.min((H - 60) / n, 32);
    let summa = 0;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n * 2; j++) {
        const k = i * n * 2 + j;
        const sak = (rnd(k) - 0.5) * Math.PI * 2; // -π…π, lai pagrieziens uz 0 būtu simetrisks
        // domēns pagriežas pret lauku (0 rad) proporcionāli laukam; karstumā – haotiski svārstās
        const a = karsts ? sak + st.t * 4 * (rnd(k + 9) - 0.5) : sak * (1 - p.B / 100);
        summa += Math.cos(a);
        const x = x0 + j * sz + sz / 2,
          y = y0 + i * sz + sz / 2;
        ctx.strokeStyle = c.border;
        ctx.strokeRect(x - sz / 2, y - sz / 2, sz, sz);
        line(
          ctx,
          x - (Math.cos(a) * sz) / 3,
          y - (Math.sin(a) * sz) / 3,
          x + (Math.cos(a) * sz) / 3,
          y + (Math.sin(a) * sz) / 3,
          '#ef4444',
          2.5,
        );
      }
    const M = karsts ? 0 : Math.max(0, summa / (n * n * 2));
    text(
      ctx,
      karsts ? `virs Kirī temperatūras (${kiri} °C) – nav magnetizācijas` : `magnetizācija ${Math.round(M * 100)}%`,
      x0,
      18,
      karsts ? c.warn : c.text,
      13,
    );
    text(ctx, '→ ārējais lauks', W - 16, H - 10, c.muted, 11, 'right');
  },
  read: (p) => [['Stāvoklis', p.T >= 770 ? 'paramagnētiķis' : 'feromagnētiķis']],
};
export default sim;
