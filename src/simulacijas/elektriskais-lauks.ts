import { icon } from '../core/icons';
import { fmt } from '../core/store';
import type { Palette, SimDef, SimEqFn } from '../types';
import { PI, arrow, dot, likne, line, text, zin as zinS } from './zimet';

// Elektriskais lauks: Kulona likums divu lādiņu laukā un plakans kondensators.

const K = 9e9;
const EPS0 = 8.85e-12;
const EPS: Record<string, [string, number]> = { gaiss: ['Gaiss', 1], stikls: ['Stikls', 7], udens: ['Ūdens', 81], papirs: ['Papīrs', 2] };
const sk = (x: number) => fmt(+x.toPrecision(3));
const zin = (x: number) => zinS(x, 3, -2, 5);

/** Kondensatora lielumi SI vienībās (S cm², d mm). */
export function kond(p: any) {
  const C = (EPS[p.vide][1] * EPS0 * p.S * 1e-4) / (p.d * 1e-3);
  return { C, q: C * p.U, E: p.U / (p.d * 1e-3), W: (C * p.U * p.U) / 2 };
}
// pārbaude: 100 cm², 1 mm, gaiss → C = 8,85·10⁻¹¹ F
console.assert(Math.abs(kond({ vide: 'gaiss', S: 100, d: 1, U: 1 }).C - 8.85e-11) < 1e-14);
// Attālums r (cm) ↔ pikseļi uz ekrāna: pie 1 cm lodītes (r = 14 px) saskaras
const attPx = (r: number) => 28 + (332 * (r - 1)) / (r + 29);
const attCm = (px: number) => {
  const a = Math.min(355, Math.max(28, px));
  return (332 + 29 * (a - 28)) / (360 - a);
};
type St = { t: number; r: number; r0: number; v: number; poz: number[] | null; vilk: number }; // r0 – attālums, no kura sākās kustība
/** Lādiņu centri pikseļos: simetriski ap viduspunktu pa savienojošo taisni. */
function pozicijas(st: St, W: number, H: number): [number, number][] {
  const [x1, y1, x2, y2] = st.poz ?? [W / 2 - 1, H / 2, W / 2 + 1, H / 2];
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, l = Math.hypot(x2 - x1, y2 - y1) || 1;
  const ux = (x2 - x1) / l, uy = (y2 - y1) / l, a = attPx(st.r) / 2;
  return [[mx - ux * a, my - uy * a], [mx + ux * a, my + uy * a]];
}
const kulons = (p: any) => (K * Math.abs(p.q1 * p.q2) * 1e-12) / (EPS[p.vide][1] * (p.r / 100) ** 2);

const sim: SimDef<St> = {
  id: 'elektriskais-lauks',
  icon: icon('electricity', 24),
  title: 'Elektriskais lauks un kondensators',
  desc: 'Velc lādiņus ar peli vai pirkstu, maini to lielumu – redzi Kulona spēku, spēka līnijas un potenciālu. Kondensatora režīmā maini klājumu laukumu, attālumu un dielektriķi.',
  theory: 'F = k·|q₁q₂| / (ε·r²) · E = U / d · C = εε₀S / d · W = CU² / 2',
  bezLaika: true,
  params: [
    {
      id: 'rezims',
      type: 'select',
      label: 'Režīms',
      options: [
        ['kulons', 'Divi lādiņi (Kulona likums)'],
        ['kond', 'Plakans kondensators'],
      ],
      value: 'kulons',
    },
    {
      id: 'vide',
      type: 'select',
      label: 'Vide / dielektriķis',
      options: Object.entries(EPS).map(([k, v]) => [k, `${v[0]} (ε = ${v[1]})`]),
      value: 'gaiss',
    },
    { id: 'q1', label: 'Lādiņš q₁', unit: 'μC', min: -100, max: 100, step: 1, value: 2 },
    { id: 'q2', label: 'Lādiņš q₂', unit: 'μC', min: -100, max: 100, step: 1, value: -3 },
    { id: 'r', label: 'Attālums r', unit: 'cm', min: 1, max: 1000, step: 1, value: 30 },
    { id: 'S', label: 'Klājuma laukums S', unit: 'cm²', min: 1, max: 10000, step: 10, value: 100 },
    { id: 'd', label: 'Attālums starp klājumiem d', unit: 'mm', min: 0.1, max: 100, step: 0.1, value: 1 },
    { id: 'U', label: 'Spriegums U', unit: 'V', min: 0, max: 10000, step: 10, value: 100 },
  ],
  reset: (p) => ({ t: 0, r: p.r, r0: p.r, v: 0, poz: null, vilk: -1 }),
  step(st, p, dt) {
    st.t += dt;
    if (p.rezims === 'kond' || st.t < 0.6 || !(p.q1 * p.q2) || st.vilk >= 0) return;
    // lādiņi kustas Kulona spēka ietekmē (paātrinājums ~ 1/r²); laika mērogs izvēlēts, lai no jebkura attāluma kustība ilgst dažas sekundes
    const pievelk = p.q1 * p.q2 < 0;
    const m = pievelk ? st.r0 : Math.max(st.r0, 30); // arī blakus nolikti vienādi lādiņi atgrūžas vismaz līdz 4 · 30 cm
    st.v += ((0.31 * m * m * st.r0) / st.r ** 2) * (pievelk ? -1 : 1) * dt;
    st.r = Math.max(st.r + st.v * dt, st.r * (1 - 8 * dt), 1); // tuvojoties beigās nepārlec vienā kadrā
    if (st.r === 1 || st.r > m * 4) st.v = 0;
  },
  isIdle: (st, p) => (p.rezims === 'kond' ? st.t > 5 : st.vilk < 0 && st.t > 0.6 && (st.v === 0 || !(p.q1 * p.q2))),
  // Lādiņus var pārvilkt ar peli vai pirkstu; pēc atlaišanas tie atkal kustas Kulona spēka ietekmē
  pointer(st, p, tips, x, y, W, H) {
    if (p.rezims === 'kond') return false;
    const poz = pozicijas(st, W, H);
    if (tips === 'down') {
      st.vilk = poz.findIndex(([qx, qy]) => Math.hypot(x - qx, y - qy) < 24);
      if (st.vilk < 0) return false;
      st.poz = poz.flat();
      st.v = 0;
      return true;
    }
    if (st.vilk < 0) return false;
    if (tips === 'up') {
      st.vilk = -1;
      st.t = 0;
      st.r0 = st.r;
      return true;
    }
    const cits = poz[1 - st.vilk];
    const jauns: [number, number] = [Math.min(W - 16, Math.max(16, x)), Math.min(H - 16, Math.max(16, y))];
    const pari = st.vilk === 0 ? [jauns, cits] : [cits, jauns];
    st.poz = pari.flat();
    st.r = attCm(Math.hypot(pari[1][0] - pari[0][0], pari[1][1] - pari[0][1]));
    return true;
  },
  draw(ctx, W, H, p, st, c: Palette) {
    if (p.rezims === 'kond') {
      const { E, q } = kond(p);
      const dala = p.U > 0 ? 1 - Math.exp(-st.t / 0.8) : 0; // kondensators lādējas
      const gap = 80 + Math.min(1, Math.log10(1 + p.d) / 2) * 150,
        pl = 50 + Math.min(1, Math.log10(p.S) / 4) * 100;
      const x1 = W / 2 - gap / 2,
        x2 = W / 2 + gap / 2,
        y0 = 40,
        yb = H - 28;
      if (EPS[p.vide][1] > 1) {
        ctx.fillStyle = 'rgba(167,139,250,0.2)';
        ctx.fillRect(x1, y0, gap, pl);
      }
      // vadi uz bateriju
      const cels: [number, number][] = [
        [x1, y0 + pl],
        [x1, yb],
        [W / 2 - 6, yb],
        [W / 2 + 6, yb],
        [x2, yb],
        [x2, y0 + pl],
      ];
      for (let i = 0; i < cels.length - 1; i++) if (i !== 2) line(ctx, ...cels[i], ...cels[i + 1], c.muted, 2);
      line(ctx, W / 2 - 6, yb - 14, W / 2 - 6, yb + 14, c.text, 3);
      line(ctx, W / 2 + 6, yb - 7, W / 2 + 6, yb + 7, c.text, 3);
      text(ctx, `U = ${fmt(p.U)} V`, W / 2, yb + 26, c.muted, 11, 'center');
      // elektroni plūst pa vadiem, kamēr kondensators lādējas
      const garumi = cels.slice(1).map((pt, i) => Math.hypot(pt[0] - cels[i][0], pt[1] - cels[i][1]));
      const kop = garumi.reduce((x, y) => x + y, 0);
      for (let k = 0; k < 10 && dala < 0.98; k++) {
        let s = ((k / 10 + st.t * 0.6) % 1) * kop,
          i = 0;
        while (s > garumi[i]) s -= garumi[i++];
        const f = s / garumi[i];
        dot(ctx, cels[i][0] + (cels[i + 1][0] - cels[i][0]) * f, cels[i][1] + (cels[i + 1][1] - cels[i][1]) * f, 3, c.accent);
      }
      line(ctx, x1, y0, x1, y0 + pl, c.bad, 6);
      line(ctx, x2, y0, x2, y0 + pl, c.accent, 6);
      const eps = EPS[p.vide][1];
      // ekvipotenciālās virsmas starp klājumiem (+ klājumam potenciāls U, − klājumam 0)
      if (dala > 0.98 && p.U > 0) {
        ctx.setLineDash([3, 4]);
        for (let k = 1; k < 4; k++) {
          const x = x1 + (gap * k) / 4;
          line(ctx, x, y0, x, y0 + pl, c.muted, 1);
          text(ctx, `${sk(p.U * (1 - k / 4))} V`, x, y0 - 6, c.muted, 10, 'center');
        }
        ctx.setLineDash([]);
      }
      // dielektriķa molekulas polarizējas: + gals pret − klājumu
      if (eps > 1) {
        const kol = Math.max(1, Math.floor(gap / 24)), rin = Math.max(1, Math.floor(pl / 22));
        for (let i = 0; i < kol; i++)
          for (let j = 0; j < rin; j++) {
            const mx = x1 + ((i + 0.5) * gap) / kol, my = y0 + ((j + 0.5) * pl) / rin;
            const a = (1 - dala) * ((i * 7 + j * 3) % 6); // nesakārtoti, līdz lauks tās pagriež
            const dx = Math.cos(a) * 4, dy = Math.sin(a) * 4;
            dot(ctx, mx - dx, my - dy, 2.2, c.accent);
            dot(ctx, mx + dx, my + dy, 2.2, c.bad);
          }
      }
      // elektrons starp klājumiem paātrinās uz + klājumu: F = e·E
      if (dala > 0.98 && p.U > 0 && gap > 40) {
        const T = 1.6, tau = (st.t % T) / T;
        const ex = x2 - 8 - (gap - 16) * tau * tau, ey = y0 + pl * 0.5;
        dot(ctx, ex, ey, 5, c.accent);
        text(ctx, '−', ex, ey + 4, '#fff', 10, 'center');
        arrow(ctx, ex - 7, ey, ex - 30, ey, c.good, 2.5);
        text(ctx, 'F = e·E', ex, ey - 10, c.good, 10, 'center');
      }
      const n = Math.max(2, Math.min(10, Math.round(pl / 16)));
      const redz = Math.round(n * dala);
      for (let i = 0; i < n; i++) {
        const y = y0 + ((i + 0.5) * pl) / n;
        if (i < redz) {
          text(ctx, '+', x1 - 14, y + 4, c.bad, 13, 'center');
          text(ctx, '−', x2 + 14, y + 4, c.accent, 13, 'center');
        }
        ctx.globalAlpha = dala;
        if (p.U > 0) arrow(ctx, x1 + 6, y, x2 - 6, y, c.warn, 1.5);
        ctx.globalAlpha = 1;
      }
      text(ctx, `E = ${zin(E * dala)} V/m · q = ${zin(q * dala)} C${dala < 0.98 ? ' (lādējas)' : ''}`, W / 2, 24, c.text, 13, 'center');
      text(ctx, `d = ${fmt(p.d)} mm`, x2 + 30, y0 + pl / 2, c.muted, 11);
      return;
    }
    // divi lādiņi kustas: pretēji pievelkas, vienādi atgrūžas
    const q: [number, number, number][] = pozicijas(st, W, H).map(([x, y], i) => [x, y, i ? p.q2 : p.q1]);
    // atgrūšanās apstājas pie audekla malas (step nezina audekla izmēru)
    if (st.v > 0 && q.some(([x, y]) => x < 14 || x > W - 14 || y < 14 || y > H - 14)) st.v = 0;
    const maxQ = Math.max(Math.abs(p.q1), Math.abs(p.q2)) || 1;
    const lauks = (gx: number, gy: number) => {
      let ex = 0, ey = 0, fi = 0;
      for (const [x, y, qq] of q) {
        const dx = gx - x, dy = gy - y, r = Math.sqrt(dx * dx + dy * dy + 100);
        ex += (qq * dx) / r ** 3;
        ey += (qq * dy) / r ** 3;
        fi += qq / r;
      }
      return [ex, ey, (fi / maxQ) * 30];
    };
    // potenciāls φ: sarkans ap +, zils ap −
    for (let gx = 0; gx < W; gx += 8)
      for (let gy = 0; gy < H; gy += 8) {
        const fi = lauks(gx + 4, gy + 4)[2];
        if (Math.abs(fi) < 0.03) continue;
        ctx.fillStyle = fi > 0 ? c.bad : c.accent;
        ctx.globalAlpha = Math.min(0.3, Math.abs(fi) * 0.3);
        ctx.fillRect(gx, gy, 8, 8);
      }
    ctx.globalAlpha = 0.75;
    // spēka līnijas: no lielākā lādiņa (pretēji lādiņi) vai no abiem (vienādi lādiņi)
    const pretejie = p.q1 * p.q2 < 0;
    q.forEach(([x0, y0, q0], i) => {
      if (!q0 || (pretejie && Math.abs(q0) < Math.abs(q[1 - i][2]))) return;
      const zime = Math.sign(q0), skaits = Math.max(4, Math.round((14 * Math.abs(q0)) / maxQ));
      for (let l = 0; l < skaits; l++) {
        const leņķis = (2 * PI * (l + 0.5)) / skaits;
        const pts: [number, number][] = [[x0 + Math.cos(leņķis) * 16, y0 + Math.sin(leņķis) * 16]];
        for (let k = 0; k < 400; k++) {
          const [lx, ly] = pts[pts.length - 1];
          const [ex, ey] = lauks(lx, ly), m = Math.hypot(ex, ey);
          if (!m) break;
          pts.push([lx + (zime * 4 * ex) / m, ly + (zime * 4 * ey) / m]);
          if (lx < -20 || lx > W + 20 || ly < -20 || ly > H + 20 || q.some(([qx, qy, qq], j) => j !== i && qq && Math.hypot(lx - qx, ly - qy) < 14)) break;
        }
        likne(ctx, pts, c.warn, 1.2);
        // bulta rāda lauka virzienu (no + uz −)
        if (pts.length > 32) {
          const [[ax, ay], [bx, by]] = zime > 0 ? [pts[30], pts[31]] : [pts[31], pts[30]];
          arrow(ctx, ax, ay, bx, by, c.warn, 1.2);
        }
      }
    });
    ctx.globalAlpha = 1;
    const F = kulons({ ...p, r: st.r });
    const garums = Math.min(100, 30 + Math.log10(1 + F) * 25);
    const pievelk = p.q1 * p.q2 < 0;
    const saskaras = pievelk && st.r === 1; // lādiņi ir lodītes, kas saskaras 1 cm attālumā
    const [[ax, ay], [bx, by]] = q, l = Math.hypot(bx - ax, by - ay) || 1;
    q.forEach(([x, y, qq], i) => {
      // spēks vērsts pa savienojošo taisni: uz otru lādiņu (pievelkas) vai prom (atgrūžas)
      const virz = (i ? -1 : 1) * (pievelk ? 1 : -1), ux = (virz * (bx - ax)) / l, uy = (virz * (by - ay)) / l;
      if (qq && p.q1 * p.q2 && !saskaras) arrow(ctx, x + ux * 14, y + uy * 14, x + ux * (14 + garums), y + uy * (14 + garums), c.warn, 3);
      dot(ctx, x, y, 14, qq > 0 ? c.bad : qq < 0 ? c.accent : c.muted);
      text(ctx, qq > 0 ? '+' : qq < 0 ? '−' : '0', x, y + 5, '#fff', 16, 'center');
      text(ctx, `${fmt(qq)} μC`, x + (i ? -10 : 10), y + 32, c.text, 12, i ? 'left' : 'right');
    });
    text(ctx, `r = ${sk(st.r)} cm · F = ${zin(F)} N`, W / 2, H - 10, c.muted, 12, 'center');
    text(
      ctx,
      p.q1 * p.q2 === 0
        ? 'nav mijiedarbības'
        : saskaras
          ? 'lādiņi saskārās'
          : pievelk
            ? 'pretēji lādiņi pievelkas'
            : 'vienādi lādiņi atgrūžas',
      W / 2,
      20,
      c.text,
      13,
      'center',
    );
  },
  read(p, st) {
    if (p.rezims === 'kond') {
      const { C, q, E, W } = kond(p);
      return [
        ['Kapacitāte C', `${zin(C)} F`],
        ['Lādiņš q', `${zin(q)} C`],
        ['Lauka intensitāte E', `${zin(E)} V/m`],
        ['Enerģija W', `${zin(W)} J`],
        ['Spēks uz elektronu F = e·E', `${zin(1.6e-19 * E)} N`],
      ];
    }
    return [
      ['Attālums r', `${sk(st.r)} cm`],
      ['Kulona spēks F', `${zin(kulons({ ...p, r: st.r }))} N`],
      ['Mijiedarbība', p.q1 * p.q2 < 0 ? 'pievelkas' : p.q1 * p.q2 > 0 ? 'atgrūžas' : 'nav'],
      ['Lauks pie q₂ no q₁', `${zin((K * Math.abs(p.q1) * 1e-6) / (EPS[p.vide][1] * (st.r / 100) ** 2))} N/C`],
    ];
  },
};
export default sim;

export const formulas: SimEqFn = (p, st) => {
  const r = st?.r ?? p.r;
  const e = EPS[p.vide][1];
  if (p.rezims === 'kond') {
    const { C, q, E, W } = kond(p);
    return [
      ['Kapacitāte', 'C = ε·ε₀·S / d', `C = ${e} · 8,85·10⁻¹² · ${zin(p.S * 1e-4)} / ${zin(p.d * 1e-3)} = ${zin(C)} F`],
      ['Lādiņš', 'q = C·U', `q = ${zin(C)} · ${fmt(p.U)} = ${zin(q)} C`],
      ['Lauka intensitāte', 'E = U / d', `E = ${fmt(p.U)} / ${zin(p.d * 1e-3)} = ${zin(E)} V/m`],
      ['Enerģija', 'W = C·U² / 2', `W = ${zin(C)} · ${fmt(p.U)}² / 2 = ${zin(W)} J`],
    ];
  }
  return [
    [
      'Kulona likums',
      'F = k·|q₁·q₂| / (ε·r²)',
      `F = 9·10⁹ · ${fmt(Math.abs(p.q1))}·10⁻⁶ · ${fmt(Math.abs(p.q2))}·10⁻⁶ / (${e} · ${zin(r / 100)}²) = ${zin(kulons({ ...p, r }))} N`,
    ],
  ];
};
