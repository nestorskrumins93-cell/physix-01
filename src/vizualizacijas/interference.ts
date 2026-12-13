import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { line, text } from '../simulacijas/zimet';

// Interference un difrakcija: viļņi no spraugām pārklājas; uz ekrāna gaišas joslas, kur d·sin θ = k·λ.

const L = 1; // attālums līdz ekrānam, m
/** Redzamās gaismas krāsa pēc viļņa garuma (nm). */
export const vilnKrasa = (nm: number, a = 1) => `hsla(${Math.round(Math.max(0, Math.min(270, ((700 - nm) / 300) * 270)))},90%,55%,${a})`;
const intensitate = (p: any, y: number) => {
  const s = y / Math.hypot(y, L); // sin θ
  const lam = p.lam * 1e-9,
    d = p.d * 1e-6,
    a = d / 4;
  const sinc = (x: number) => (Math.abs(x) < 1e-9 ? 1 : Math.sin(x) / x);
  const env = sinc((Math.PI * a * s) / lam) ** 2;
  if (p.rez === 'viena') return sinc((Math.PI * d * s) / lam) ** 2;
  if (p.rez === 'divas') return env * Math.cos((Math.PI * d * s) / lam) ** 2;
  const fi = (Math.PI * d * s) / lam,
    N = 8; // režģis ar 8 spraugām (zīmējumam pietiek)
  const r = Math.abs(Math.sin(fi)) < 1e-6 ? 1 : (Math.sin(N * fi) / (N * Math.sin(fi))) ** 2;
  return env * r;
};

const sim: SimDef<{ t: number }> = {
  id: 'interference',
  icon: '',
  title: 'Interference un difrakcija',
  desc: '',
  theory: '',
  params: [
    {
      id: 'rez',
      type: 'select',
      label: 'Šķērslis',
      options: [
        ['divas', 'Divas spraugas'],
        ['viena', 'Viena sprauga'],
        ['rezgis', 'Difrakcijas režģis'],
      ],
      value: 'divas',
    },
    { id: 'lam', label: 'Viļņa garums λ', unit: 'nm', min: 400, max: 700, step: 10, value: 600 },
    { id: 'd', label: 'Spraugu attālums d (platums vienai)', unit: 'μm', min: 5, max: 100, step: 1, value: 20 },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  draw(ctx, W, H, p, st, c: Palette) {
    const kr = vilnKrasa(p.lam);
    const bx = W * 0.25,
      ex = W * 0.62,
      cy = H / 2;
    const n = p.rez === 'viena' ? 1 : p.rez === 'divas' ? 2 : 5;
    const spr = Array.from({ length: n }, (_, i) => cy + (i - (n - 1) / 2) * 22);
    // krītošie plakanie viļņi
    for (let x = 20 + ((st.t * 30) % 16); x < bx; x += 16) line(ctx, x, cy - 60, x, cy + 60, vilnKrasa(p.lam, 0.5), 1.5);
    // aizsegs ar spraugām
    ctx.fillStyle = c.muted;
    ctx.fillRect(bx - 3, 10, 6, H - 20);
    ctx.globalCompositeOperation = 'destination-out';
    for (const y of spr) ctx.fillRect(bx - 4, y - 4, 8, 8);
    ctx.globalCompositeOperation = 'source-over';
    // apļveida viļņi no spraugām
    ctx.save();
    ctx.beginPath();
    ctx.rect(bx, 0, ex - bx, H);
    ctx.clip();
    for (const y of spr)
      for (let r = (st.t * 30) % 16; r < ex - bx + 40; r += 16) {
        ctx.strokeStyle = vilnKrasa(p.lam, 0.35);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(bx, y, r, -Math.PI / 2, Math.PI / 2);
        ctx.stroke();
      }
    ctx.restore();
    // ekrāns: joslas un intensitātes grafiks (±15 cm)
    const Ymax = 0.15;
    for (let py = 10; py < H - 10; py += 2) {
      const I = intensitate(p, ((py - cy) / (H / 2 - 10)) * Ymax);
      ctx.fillStyle = vilnKrasa(p.lam, I);
      ctx.fillRect(ex, py, 18, 2);
    }
    ctx.strokeStyle = kr;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let py = 10; py < H - 10; py += 2) {
      const I = intensitate(p, ((py - cy) / (H / 2 - 10)) * Ymax);
      py === 10 ? ctx.moveTo(ex + 30 + I * (W - ex - 50), py) : ctx.lineTo(ex + 30 + I * (W - ex - 50), py);
    }
    ctx.stroke();
    const dy = ((p.lam * 1e-9 * L) / (p.d * 1e-6)) * 100;
    text(
      ctx,
      p.rez === 'viena' ? 'difrakcija: centrā plata gaiša josla' : `joslu attālums Δy = λL/d = ${fmt(+dy.toFixed(1))} cm`,
      16,
      20,
      c.text,
      12,
    );
    text(ctx, 'ekrāns (1 m attālumā)', ex, H - 2, c.muted, 10);
  },
  read: (p) => [['Joslu attālums', `${fmt(+(((p.lam * 1e-9) / (p.d * 1e-6)) * 100).toFixed(1))} cm`]],
};
export default sim;
