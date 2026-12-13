import type { Palette, SimDef } from '../types';
import { dot, line, text } from '../simulacijas/zimet';

// Ķēdes reakcija: neitrons sašķeļ urāna kodolu, izdalās enerģija un 2–3 jauni neitroni.
// Reaktorā regulējošie stieņi absorbē liekos neitronus, lai pavairošanas koeficients k ≈ 1.

const sim: SimDef<{ t: number }> = {
  id: 'kedes-reakcija',
  icon: '',
  title: 'Ķēdes reakcija',
  desc: '',
  theory: '',
  params: [{ id: 'k', label: 'Pavairošanas koeficients k', unit: '', min: 0.5, max: 2.5, step: 0.1, value: 1 }],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  isIdle: (st) => st.t > 5,
  draw(ctx, W, H, p, st, c: Palette) {
    const paaudzes = 6;
    const dx = (W - 80) / paaudzes;
    const rad = Math.min(paaudzes, Math.floor(st.t / 0.8) + 1); // cik paaudzes jau parādītas
    let kodoli = 1,
      kopa = 0;
    for (let g = 0; g < rad; g++) {
      const n = Math.min(40, Math.round(kodoli));
      kopa += kodoli;
      for (let i = 0; i < n; i++) {
        const y = H / 2 + (i - (n - 1) / 2) * Math.min(14, (H - 60) / Math.max(n, 1));
        dot(ctx, 50 + g * dx, y, 6, '#16a34a');
        if (g + 1 < rad) {
          // neitroni uz nākamās paaudzes kodoliem
          const nn = Math.min(40, Math.round(kodoli * p.k));
          const j = Math.floor((i * nn) / n);
          const y2 = H / 2 + (j - (nn - 1) / 2) * Math.min(14, (H - 60) / Math.max(nn, 1));
          if (nn) line(ctx, 56 + g * dx, y, 44 + (g + 1) * dx, y2, 'rgba(148,163,184,0.5)', 1);
        }
      }
      kodoli *= p.k;
    }
    const st_ =
      p.k < 0.95
        ? 'k < 1: reakcija izdziest'
        : p.k > 1.05
          ? 'k > 1: reakcija strauji pieaug (atombumba)'
          : 'k ≈ 1: vadāma reakcija (kodolreaktors)';
    text(ctx, st_, 16, 22, p.k > 1.05 ? c.bad : p.k < 0.95 ? c.muted : c.good, 13);
    text(ctx, `sašķelti kodoli: ${Math.round(kopa)}`, W - 16, H - 10, c.text, 12, 'right');
  },
  read: (p) => [['Kodolu skaits 10. paaudzē', `${Math.round(p.k ** 10)}`]],
};
export default sim;
