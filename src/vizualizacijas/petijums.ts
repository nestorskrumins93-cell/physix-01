import type { Palette, SimDef } from '../types';
import { arrow, dot, text } from '../simulacijas/zimet';

// Pētījuma soļi pa apli; izvēlētam piemēram parādīts, kas notiek katrā solī.

const SOLI = ['Jautājums', 'Hipotēze', 'Eksperiments', 'Mērījumi', 'Secinājums'];
const PIEMERI: Record<string, [string, string[]]> = {
  svarsts: [
    'Svārsts',
    [
      'Vai svārsta periods atkarīgs no masas?',
      'Periods nav atkarīgs no masas',
      'Maina masu, garumu atstāj',
      'T = 1,4 s visām masām',
      'Hipotēze apstiprinājās',
    ],
  ],
  kusana: [
    'Ledus kušana',
    ['Kur ledus izkūst ātrāk?', 'Sālsūdenī ātrāk', 'Vienādus gabalus liek divās glāzēs', 'Laiks: 6 min un 9 min', 'Sālsūdenī kūst ātrāk'],
  ],
  skana: [
    'Skaņas augstums',
    [
      'No kā atkarīgs stīgas skaņas augstums?',
      'Īsāka stīga – augstāka skaņa',
      'Maina stīgas garumu',
      'f pieaug, garumu samazinot',
      'Hipotēze apstiprinājās',
    ],
  ],
};

const sim: SimDef<{ t: number }> = {
  id: 'petijums',
  icon: '',
  title: 'Kā notiek pētījums',
  desc: '',
  theory: '',
  params: [{ id: 'pie', type: 'select', label: 'Piemērs', options: Object.entries(PIEMERI).map(([k, v]) => [k, v[0]]), value: 'svarsts' }],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  draw(ctx, _W, H, p, st, c: Palette) {
    const aktivs = Math.floor(st.t / 2.2) % SOLI.length;
    const cx = 150,
      cy = H / 2,
      R = 85;
    const pt = (i: number): [number, number] => [
      cx + R * Math.cos(-Math.PI / 2 + (i * 2 * Math.PI) / 5),
      cy + R * Math.sin(-Math.PI / 2 + (i * 2 * Math.PI) / 5),
    ];
    SOLI.forEach((_, i) => {
      const [x1, y1] = pt(i),
        [x2, y2] = pt(i + 1);
      const k = 22 / Math.hypot(x2 - x1, y2 - y1);
      arrow(ctx, x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, x2 - (x2 - x1) * k, y2 - (y2 - y1) * k, c.border, 1.5);
    });
    SOLI.forEach((s, i) => {
      const [x, y] = pt(i);
      dot(ctx, x, y, 20, i === aktivs ? c.accent : c.border);
      text(ctx, String(i + 1), x, y + 5, '#fff', 14, 'center');
      text(ctx, s, x, y + (y < cy ? -26 : 36), i === aktivs ? c.accent : c.muted, 12, 'center');
    });
    const [, apr] = PIEMERI[p.pie];
    text(ctx, `${aktivs + 1}. ${SOLI[aktivs]}`, 290, 70, c.accent, 16);
    text(ctx, apr[aktivs], 290, 100, c.text, 14);
    apr.forEach((a, i) => text(ctx, `${i + 1}. ${a}`, 290, 140 + i * 18, i <= aktivs ? c.text : c.border, 11));
  },
  read: (_p, st) => [['Solis', SOLI[Math.floor(st.t / 2.2) % SOLI.length]]],
};
export default sim;
