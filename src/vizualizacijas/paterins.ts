import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { text } from '../simulacijas/zimet';

// Elektroenerģijas patēriņš: E = P·t (kW·h), izmaksas = E · tarifs; salīdzina ierīces mēneša griezumā.

const IERICES: [string, number, number, string][] = [
  // nosaukums, jauda W, stundas dienā, krāsa
  ['Ledusskapis', 150, 8, '#60a5fa'],
  ['Tējkanna', 2000, 0.3, '#f97316'],
  ['Veļasmašīna', 2000, 0.5, '#a78bfa'],
  ['Dators', 100, 4, '#22c55e'],
  ['LED apgaismojums', 40, 5, '#facc15'],
  ['Kvēlspuldzes', 300, 5, '#ef4444'],
];

const sim: SimDef = {
  id: 'paterins',
  icon: '',
  title: 'Elektroenerģijas patēriņš',
  desc: '',
  theory: '',
  isStatic: true,
  params: [
    { id: 'cena', label: 'Tarifs', unit: 'EUR/kW·h', min: 0.05, max: 0.5, step: 0.01, value: 0.2 },
    { id: 'dienas', label: 'Dienas', unit: '', min: 1, max: 365, step: 1, value: 30 },
  ],
  reset: () => ({}),
  step() {},
  draw(ctx, W, H, p, _st, c: Palette) {
    const kwh = IERICES.map(([, P, h]) => (P / 1000) * h * p.dienas);
    const max = Math.max(...kwh);
    const x0 = 140,
      w = W - x0 - 140;
    IERICES.forEach(([nos, P, h, kr], i) => {
      const y = 30 + i * ((H - 50) / IERICES.length);
      text(ctx, nos, x0 - 10, y + 14, c.text, 12, 'right');
      ctx.fillStyle = kr;
      ctx.fillRect(x0, y, (kwh[i] / max) * w, 18);
      text(
        ctx,
        `${fmt(+kwh[i].toFixed(1))} kW·h = ${fmt(+(kwh[i] * p.cena).toFixed(2))} €`,
        x0 + (kwh[i] / max) * w + 8,
        y + 14,
        c.muted,
        11,
      );
      text(ctx, `${P} W · ${fmt(h)} h/d`, x0 - 10, y + 28, c.border, 9, 'right');
    });
    const kop = kwh.reduce((a, b) => a + b, 0);
    text(
      ctx,
      `E = P·t; kopā ${fmt(Math.round(kop))} kW·h = ${fmt(+(kop * p.cena).toFixed(2))} € par ${p.dienas} dienām`,
      16,
      16,
      c.accent,
      12,
    );
  },
  read: (p) => [['LED pret kvēlspuldzēm', `ietaupa ${fmt(+(((300 - 40) / 1000) * 5 * p.dienas * p.cena).toFixed(2))} €`]],
};
export default sim;
