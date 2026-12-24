import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { line, text } from '../simulacijas/zimet';

// Blīvums: vienāda tilpuma vielas kubs un ūdens kubs uz svirsvariem; ūdenī tas peld vai grimst.

export const VIELAS: Record<string, [string, number, string]> = {
  korkis: ['Korķis', 0.24, '#c08b5c'],
  koks: ['Priede', 0.5, '#deb887'],
  ledus: ['Ledus', 0.9, '#bfe3ff'],
  udens: ['Ūdens', 1, 'rgba(59,130,246,0.7)'],
  alumins: ['Alumīnijs', 2.7, '#c9d1dc'],
  dzelzs: ['Dzelzs', 7.8, '#8b93a1'],
  svins: ['Svins', 11.3, '#6b7280'],
  zelts: ['Zelts', 19.3, '#facc15'],
};

const sim: SimDef<{ t: number }> = {
  id: 'blivums',
  icon: '',
  title: 'Blīvums',
  desc: '',
  theory: '',
  params: [
    { id: 'viela', type: 'select', label: 'Viela', options: Object.entries(VIELAS).map(([k, v]) => [k, v[0]]), value: 'alumins' },
    { id: 'V', label: 'Tilpums V', unit: 'cm³', min: 1, max: 1000, step: 1, value: 20 },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  isIdle: (st) => st.t > 3,
  draw(ctx, W, _H, p, st, c: Palette) {
    const [nos, rho, kr] = VIELAS[p.viela];
    const m = rho * p.V;
    // svirsvari: pa kreisi viela, pa labi tāds pats tilpums ūdens
    const cx = W * 0.3,
      cy = 80,
      L = Math.min(130, W * 0.22);
    const merkis = Math.max(-0.3, Math.min(0.3, (m - p.V) / (m + p.V)));
    const a = -merkis * Math.min(1, st.t * 1.5); // smagākā puse nolaižas
    const kube = 16 + Math.cbrt(p.V) * 3.2;
    ctx.fillStyle = c.muted;
    ctx.fillRect(cx - 4, cy, 8, 130);
    ctx.fillRect(cx - 40, cy + 130, 80, 8);
    line(ctx, cx - L * Math.cos(a), cy - L * Math.sin(a), cx + L * Math.cos(a), cy + L * Math.sin(a), c.text, 4);
    (
      [
        [-1, kr, nos, m],
        [1, VIELAS.udens[2], 'Ūdens', p.V],
      ] as [number, string, string, number][]
    ).forEach(([puse, krasa, n, masa]) => {
      const x = cx + puse * L * Math.cos(a),
        y = cy + puse * L * Math.sin(a);
      line(ctx, x, y, x, y + 40, c.muted, 1);
      line(ctx, x - 34, y + 40, x + 34, y + 40, c.text, 3);
      ctx.fillStyle = krasa;
      ctx.fillRect(x - kube / 2, y + 39 - kube, kube, kube);
      text(ctx, `${n}: ${fmt(+masa.toPrecision(4))} g`, x, y + 60, c.text, 12, 'center');
    });
    text(
      ctx,
      `Vienāds tilpums ${fmt(p.V)} cm³ – ${m > p.V ? `${nos.toLowerCase()} ir smagāks` : m < p.V ? `${nos.toLowerCase()} ir vieglāks` : 'vienāda masa'}`,
      cx,
      24,
      c.text,
      13,
      'center',
    );
    // trauks ar ūdeni: peld vai grimst
    const tx = W * 0.68,
      tw = W * 0.26,
      ty = 70,
      th = 150;
    ctx.fillStyle = 'rgba(59,130,246,0.25)';
    ctx.fillRect(tx, ty + 30, tw, th - 30);
    ctx.strokeStyle = c.text;
    ctx.lineWidth = 2;
    ctx.strokeRect(tx, ty, tw, th);
    const k = 30;
    const virsma = ty + 30;
    const gala = rho < 1 ? virsma - k + k * rho : ty + th - k; // peldošs iegrimst daļā ρ/ρ_ūdens
    const y = virsma - k - 20 + (gala - (virsma - k - 20)) * Math.min(1, st.t / 2);
    ctx.fillStyle = kr;
    ctx.fillRect(tx + tw / 2 - k / 2, y, k, k);
    text(ctx, rho < 1 ? 'peld' : rho > 1 ? 'grimst' : 'peld ūdens iekšā', tx + tw / 2, ty + th + 18, c.text, 13, 'center');
  },
  read: (p) => {
    const [, rho] = VIELAS[p.viela];
    return [
      ['Blīvums ρ', `${fmt(rho)} g/cm³ = ${fmt(rho * 1000)} kg/m³`],
      ['Masa m = ρ·V', `${fmt(+(rho * p.V).toPrecision(4))} g`],
    ];
  },
};
export default sim;
