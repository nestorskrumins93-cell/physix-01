import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { asis, likne, text } from '../simulacijas/zimet';

// Siltumstarojums: absolūti melna ķermeņa spektrs pēc Planka formulas; maksimums λ_max = b/T (Vīna likums),
// jo karstāks ķermenis, jo īsāki viļņi un "zilāka" krāsa.

const B = 2.898e-3; // Vīna konstante, m·K
const planks = (lam: number, T: number) => 1 / (lam ** 5 * (Math.exp(1.4388e-2 / (lam * T)) - 1));
/** Aptuvena zvaigznes krāsa pēc temperatūras. */
const krasa = (T: number) => (T < 3500 ? '#ff7b3a' : T < 5000 ? '#ffb46b' : T < 6500 ? '#fff4d6' : T < 9000 ? '#e3ecff' : '#a9c4ff');

const sim: SimDef = {
  id: 'planka',
  icon: '',
  title: 'Siltumstarojuma spektrs',
  desc: '',
  theory: '',
  isStatic: true,
  params: [{ id: 'T', label: 'Temperatūra T', unit: 'K', min: 1000, max: 12000, step: 100, value: 5800 }],
  reset: () => ({}),
  step() {},
  draw(ctx, W, H, p, _st, c: Palette) {
    const lmax = 3e-6;
    const ymax = Math.max(planks(B / p.T, p.T), planks(B / 5800, 5800)) * 1.1; // mērogs pēc karstākās no abām līknēm
    const uz = asis(ctx, 40, 24, W - 180, H - 60, lmax, 0, ymax, 'λ (līdz 3000 nm)', 'starojuma intensitāte', c);
    // redzamā josla
    for (let nm = 380; nm < 750; nm += 5) {
      ctx.fillStyle = `hsla(${Math.round(((700 - nm) / 300) * 270)},90%,55%,0.25)`;
      const [xa] = uz(nm * 1e-9, 0),
        [xb] = uz((nm + 5) * 1e-9, 0);
      ctx.fillRect(xa, 24, xb - xa + 0.5, H - 60);
    }
    for (const [T, kr] of [
      [p.T, c.bad],
      [5800, c.border],
    ] as [number, string][])
      likne(
        ctx,
        Array.from({ length: 200 }, (_, i) => uz(((i + 1) / 200) * lmax, Math.min(ymax * 1.05, planks(((i + 1) / 200) * lmax, T)))),
        kr,
        T === p.T ? 2.5 : 1,
      );
    const lm = B / p.T;
    text(ctx, `λ_max = b/T = ${fmt(Math.round(lm * 1e9))} nm`, 50, 40, c.text, 13);
    text(ctx, 'pelēkā līkne – Saule (5800 K)', 50, 58, c.muted, 11);
    ctx.fillStyle = krasa(p.T);
    ctx.beginPath();
    ctx.arc(W - 70, H / 2, 40, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${fmt(p.T)} K`, W - 70, H / 2 + 62, c.text, 12, 'center');
  },
  read: (p) => [['Maksimums λ_max', `${fmt(Math.round((B / p.T) * 1e9))} nm`]],
};
export default sim;
