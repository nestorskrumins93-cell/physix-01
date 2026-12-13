import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { dot, line, text } from '../simulacijas/zimet';
import { vilnKrasa } from './interference';

// Ūdeņraža atoma enerģijas līmeņi E_n = −13,6/n² eV; pārejot uz zemāku līmeni, atoms izstaro fotonu
// ar hf = E_augšējais − E_apakšējais (emisijas spektrs); absorbcijā – otrādi.

const E = (n: number) => -13.6 / (n * n);
export const vilnisNm = (no: number, uz: number) => 1240 / Math.abs(E(no) - E(uz)); // λ = hc/ΔE, hc = 1240 eV·nm
// pārbaude: 3 → 2 ir sarkanā Balmera līnija ~656 nm
console.assert(Math.abs(vilnisNm(3, 2) - 656) < 2);

const sim: SimDef<{ t: number }> = {
  id: 'spektri',
  icon: '',
  title: 'Atoma spektrs',
  desc: '',
  theory: '',
  params: [
    { id: 'no', label: 'No līmeņa', unit: '', min: 2, max: 6, step: 1, value: 3 },
    { id: 'uz', label: 'Uz līmeni', unit: '', min: 1, max: 5, step: 1, value: 2 },
    {
      id: 'rez',
      type: 'select',
      label: 'Process',
      options: [
        ['em', 'Emisija (izstaro)'],
        ['abs', 'Absorbcija (uzņem)'],
      ],
      value: 'em',
    },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  draw(ctx, W, H, p, st, c: Palette) {
    const [aug, apak] = [Math.max(p.no, p.uz), Math.min(p.no, p.uz)];
    if (aug === apak) {
      text(ctx, 'Izvēlies dažādus līmeņus', 16, 22, c.text, 13);
      return;
    }
    const y = (n: number) => 30 + (H - 60) * (1 - (E(n) + 13.6) / 13.6);
    for (let n = 1; n <= 6; n++) {
      line(ctx, 40, y(n), W * 0.45, y(n), c.border, 1.5);
      if (n <= 4) text(ctx, `n=${n}  ${fmt(+E(n).toFixed(2))} eV`, W * 0.45 + 6, y(n) + 4, c.muted, 10); // augstākie līmeņi pārāk cieši
    }
    const lam = vilnisNm(aug, apak);
    const redz = lam >= 380 && lam <= 750;
    const kr = redz ? vilnKrasa(lam) : lam < 380 ? 'hsl(280,70%,75%)' : 'hsl(0,60%,40%)';
    const k = Math.min(1, (st.t % 3) / 1.5);
    const em = p.rez === 'em';
    const [y1, y2] = em ? [y(aug), y(apak)] : [y(apak), y(aug)];
    dot(ctx, 120, y1 + (y2 - y1) * k, 7, c.accent);
    // fotons
    const fx = em ? 140 + k * 200 : 340 - k * 200;
    if ((em && k > 0.05) || (!em && k < 0.95)) {
      ctx.strokeStyle = kr;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let s = 0; s < 40; s++) ctx.lineTo(fx + s, (y(aug) + y(apak)) / 2 + 6 * Math.sin(s * (600 / lam)));
      ctx.stroke();
    }
    // spektra josla
    const sx = W * 0.62,
      sw = W - sx - 20;
    for (let nm = 380; nm < 750; nm += 3) {
      ctx.fillStyle = em ? 'rgba(0,0,0,0.85)' : vilnKrasa(nm, 0.8);
      ctx.fillRect(sx + ((nm - 380) / 370) * sw, 60, (3 / 370) * sw + 0.5, 40);
    }
    if (redz) line(ctx, sx + ((lam - 380) / 370) * sw, 60, sx + ((lam - 380) / 370) * sw, 100, em ? kr : '#000', 3);
    text(ctx, em ? 'emisijas spektrs' : 'absorbcijas spektrs', sx, 52, c.muted, 11);
    text(
      ctx,
      `λ = ${fmt(Math.round(lam))} nm ${redz ? '' : lam < 380 ? '(ultravioletais – neredzams)' : '(infrasarkanais – neredzams)'}`,
      sx,
      124,
      c.text,
      12,
    );
    text(ctx, `hf = ${fmt(+(E(aug) - E(apak)).toFixed(2))} eV`, sx, 144, c.text, 12);
  },
  read: (p) => (p.no === p.uz ? [] : [['Fotona λ', `${fmt(Math.round(vilnisNm(p.no, p.uz)))} nm`]]),
};
export default sim;
