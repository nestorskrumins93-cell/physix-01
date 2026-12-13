import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { dot, rnd, text } from '../simulacijas/zimet';

// Visuma izplešanās: visas galaktikas attālinās cita no citas; jo tālāk, jo ātrāk – Habla likums v = H₀·d.

const H0 = 70; // km/s uz megaparseku

const sim: SimDef<{ t: number }> = {
  id: 'habls',
  icon: '',
  title: 'Visuma izplešanās',
  desc: '',
  theory: '',
  params: [{ id: 'd', label: 'Galaktikas attālums d', unit: 'Mpc', min: 10, max: 1000, step: 10, value: 200 }],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  draw(ctx, W, H, p, st, c: Palette) {
    const cx = W * 0.35,
      cy = H / 2;
    const merogs = 1 + ((st.t * 0.12) % 0.8); // "telpa" izstiepjas, cikls atkārtojas
    for (let i = 0; i < 40; i++) {
      const x = (rnd(i) - 0.5) * 300,
        y = (rnd(i + 40) - 0.5) * 200;
      dot(ctx, cx + x * merogs * 0.8, cy + y * merogs * 0.8, 2.5, '#cbd5e1');
    }
    dot(ctx, cx, cy, 5, c.accent);
    text(ctx, 'Piena Ceļš', cx + 8, cy - 8, c.accent, 11);
    const v = H0 * p.d;
    text(ctx, 'katra galaktika attālinās no visām pārējām', 16, 22, c.text, 12);
    text(ctx, `v = H₀·d = 70 · ${fmt(p.d)} = ${fmt(v)} km/s`, W * 0.62, 80, c.accent, 13);
    text(ctx, `tas ir ${fmt(+((v / 300000) * 100).toFixed(1))}% no gaismas ātruma`, W * 0.62, 104, c.muted, 12);
    text(ctx, 'spektra līnijas nobīdās uz sarkano pusi', W * 0.62, 130, c.muted, 12);
  },
  read: (p) => [['Attālināšanās ātrums', `${fmt(H0 * p.d)} km/s`]],
};
export default sim;
