import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { dot, line, rnd, text } from '../simulacijas/zimet';

// Strāva dažādās vidēs: metālos – brīvie elektroni (pretestība aug ar temperatūru, supravadītājā – nulle),
// elektrolītos – joni (elektrolīze m = k·I·t), gāzēs – joni un elektroni pēc jonizācijas, vakuumā – termoelektroni.

const VIDES: Record<string, string> = {
  metals: 'Metāls',
  supra: 'Supravadītājs',
  elektrolits: 'Elektrolīts',
  gaze: 'Gāze (izlāde)',
  vakuums: 'Vakuums',
};

const sim: SimDef<{ t: number }> = {
  id: 'vaditspeja',
  icon: '',
  title: 'Strāva vielās',
  desc: '',
  theory: '',
  params: [
    { id: 'vide', type: 'select', label: 'Vide', options: Object.entries(VIDES), value: 'metals' },
    { id: 'T', label: 'Temperatūra', unit: 'K', min: 4, max: 600, step: 1, value: 293 },
    { id: 'U', label: 'Spriegums', unit: '%', min: 0, max: 100, step: 5, value: 50 },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  draw(ctx, W, H, p, st, c: Palette) {
    const x0 = 40,
      x1 = W - 40,
      y0 = 40,
      y1 = H - 50;
    const gar = x1 - x0;
    const v = p.U / 100;
    ctx.strokeStyle = c.border;
    ctx.strokeRect(x0, y0, gar, y1 - y0);
    text(ctx, '−', x0 - 14, (y0 + y1) / 2 + 5, c.accent, 18, 'center');
    text(ctx, '+', x1 + 14, (y0 + y1) / 2 + 5, c.bad, 18, 'center');
    const kust = (i: number, atr: number, virz: number) => x0 + ((((rnd(i) * gar + st.t * atr * 60 * virz) % gar) + gar) % gar);
    if (p.vide === 'metals' || p.vide === 'supra') {
      const Tk = 9; // kritiskā temperatūra (piem., niobijs)
      const supra = p.vide === 'supra' && p.T < Tk;
      const trice = supra ? 0 : Math.sqrt(p.T / 293) * 3;
      for (let i = 0; i < 36; i++) {
        const x = x0 + 20 + ((i % 12) * (gar - 40)) / 11,
          y = y0 + 25 + Math.floor(i / 12) * ((y1 - y0 - 50) / 2);
        dot(ctx, x + trice * Math.sin(st.t * 23 + i), y + trice * Math.cos(st.t * 19 + i), 8, '#94a3b8');
      }
      // elektroni dreifē no − uz +; saduroties ar joniem tie bremzējas
      const R = supra ? 0 : 1 + 0.004 * (p.T - 293);
      for (let i = 0; i < 40; i++) dot(ctx, kust(i, v / Math.max(R, 0.3), 1), y0 + 10 + rnd(i + 99) * (y1 - y0 - 20), 3, c.accent);
      text(
        ctx,
        supra
          ? `T < ${Tk} K – pretestība nulle (supravadītspēja)`
          : `R = R₀(1 + αΔt) ≈ ${fmt(+Math.max(0.05, R).toFixed(2))}·R₀ – joni svārstās, kavē elektronus`,
        16,
        22,
        c.text,
        12,
      );
      return;
    }
    if (p.vide === 'elektrolits') {
      ctx.fillStyle = 'rgba(59,130,246,0.15)';
      ctx.fillRect(x0, y0, gar, y1 - y0);
      for (let i = 0; i < 20; i++) {
        const y = y0 + 10 + rnd(i + 5) * (y1 - y0 - 20);
        dot(ctx, kust(i, v * 0.4, -1), y, 6, '#f59e0b'); // Cu²⁺ uz katodu (−)
        dot(ctx, kust(i + 50, v * 0.4, 1), y + 8, 5, '#22c55e'); // anjoni uz anodu (+)
      }
      // uz katoda uzkrājas varš
      ctx.fillStyle = '#d97706';
      ctx.fillRect(x0, y0, Math.min(20, st.t * v * 2), y1 - y0);
      text(ctx, `elektrolīze: joni kustas pretējos virzienos, uz katoda izdalās metāls (m = k·I·t)`, 16, 22, c.text, 12);
      return;
    }
    if (p.vide === 'gaze') {
      const izlade = v > 0.6;
      ctx.fillStyle = izlade ? `rgba(196,181,253,${0.2 + 0.3 * Math.abs(Math.sin(st.t * 10))})` : 'transparent';
      ctx.fillRect(x0, y0, gar, y1 - y0);
      const n = izlade ? 40 : 6;
      for (let i = 0; i < n; i++) {
        const y = y0 + 10 + rnd(i + 3) * (y1 - y0 - 20);
        dot(ctx, kust(i, v * 1.5, 1), y, 3, c.accent);
        dot(ctx, kust(i + 70, v * 0.4, -1), y + 6, 5, '#f472b6');
      }
      text(
        ctx,
        izlade ? 'patstāvīga izlāde: elektroni triecienos jonizē molekulas' : 'maz jonu – strāva vāja (nepatstāvīga izlāde)',
        16,
        22,
        c.text,
        12,
      );
      return;
    }
    // vakuums: karsts katods izstaro elektronus
    const emisija = p.T > 400;
    line(ctx, x0 + 4, y0, x0 + 4, y1, emisija ? '#f97316' : c.muted, 6);
    if (emisija) for (let i = 0; i < 30; i++) dot(ctx, kust(i, v, 1), y0 + 10 + rnd(i + 11) * (y1 - y0 - 20), 3, c.accent);
    text(
      ctx,
      emisija
        ? 'termoelektronu emisija: karsts katods izstaro elektronus'
        : 'katods auksts – elektronu nav, strāvas nav (sildi virs 400 K)',
      16,
      22,
      c.text,
      12,
    );
  },
  read: (p) => [
    [
      'Lādiņnesēji',
      {
        metals: 'elektroni',
        supra: 'elektroni',
        elektrolits: 'pozitīvi un negatīvi joni',
        gaze: 'joni un elektroni',
        vakuums: 'elektroni no katoda',
      }[p.vide as string]!,
    ],
  ],
};
export default sim;
