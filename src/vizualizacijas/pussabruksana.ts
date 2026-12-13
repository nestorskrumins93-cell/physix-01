import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { asis, dot, likne, rnd, text } from '../simulacijas/zimet';

// Pussabrukšanas periods: katrs kodols sabrūk nejauši, bet pēc katra T½ paliek puse: N = N₀·2^(−t/T½).

const N0 = 200;
const T_EKR = 3; // viens pussabrukšanas periods ekrānā ilgst 3 s

const sim: SimDef<{ t: number }> = {
  id: 'pussabruksana',
  icon: '',
  title: 'Pussabrukšanas periods',
  desc: '',
  theory: '',
  params: [{ id: 'T', label: 'Pussabrukšanas periods T½', unit: 'gadi', min: 1, max: 100, step: 1, value: 30 }],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  isIdle: (st) => st.t > T_EKR * 5,
  draw(ctx, W, H, p, st, c: Palette) {
    const periodi = st.t / T_EKR;
    // katram kodolam savs nejaušs "dzīves ilgums" – kopā sanāk eksponente
    let palikusi = 0;
    for (let i = 0; i < N0; i++) {
      const dzive = -Math.log2(1 - rnd(i) * 0.9999);
      const dzivs = dzive > periodi;
      if (dzivs) palikusi++;
      dot(ctx, 20 + (i % 20) * 9, 30 + Math.floor(i / 20) * 9, 3.2, dzivs ? '#22c55e' : c.border);
    }
    text(ctx, `nesabrukuši: ${palikusi} no ${N0}`, 20, H - 30, c.text, 12);
    text(ctx, `laiks: ${fmt(Math.round(periodi * p.T))} gadi`, 20, H - 12, c.muted, 12);
    const uz = asis(ctx, 230, 24, W - 250, H - 60, 5, 0, N0, `t (T½ = ${p.T} gadi)`, 'N', c);
    likne(
      ctx,
      Array.from({ length: 101 }, (_, i) => uz((i / 100) * 5, N0 * 2 ** (-(i / 100) * 5))),
      c.border,
      1.5,
    );
    dot(ctx, ...uz(Math.min(5, periodi), palikusi), 5, c.accent);
    for (let k = 1; k <= 4; k++) text(ctx, `${k}T½`, uz(k, 0)[0], uz(0, 0)[1] + 14, c.muted, 10, 'center');
  },
  read: (p, st) => [
    ['Atlikusī daļa', `${fmt(Math.round(100 * 2 ** -(st.t / T_EKR)))}% pēc ${fmt(Math.round((st.t / T_EKR) * p.T))} gadiem`],
  ],
};
export default sim;
