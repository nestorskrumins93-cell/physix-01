import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { icon } from '../core/icons';
import { $, esc, fmt, getPalette, parseNum, store } from '../core/store';
import MainstravaSim from './MainstravaSim';
import { isSimLocked, renderPaywallGate } from './paywall';
import type { CleanupFn, Palette, SimDef, SimEqFn } from '../types';

const PI = Math.PI;
const rad = (d: number) => (d * PI) / 180;
const deg = (r: number) => (r * 180) / PI;
const qfmt = (x: number) => fmt(+Number(x).toPrecision(4));

function line(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, col: string, w = 1): void {
  ctx.strokeStyle = col;
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, col: string): void {
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, PI * 2);
  ctx.fill();
}

function text(
  ctx: CanvasRenderingContext2D,
  t: string,
  x: number,
  y: number,
  col: string,
  size = 12,
  align: CanvasTextAlign = 'left'
): void {
  ctx.fillStyle = col;
  ctx.font = `${size}px "Chakra Petch", sans-serif`;
  ctx.textAlign = align;
  ctx.fillText(t, x, y);
}

function arrow(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, col: string, w = 3): void {
  const a = Math.atan2(y2 - y1, x2 - x1);
  line(ctx, x1, y1, x2, y2, col, w);
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - 10 * Math.cos(a - 0.4), y2 - 10 * Math.sin(a - 0.4));
  ctx.lineTo(x2 - 10 * Math.cos(a + 0.4), y2 - 10 * Math.sin(a + 0.4));
  ctx.closePath();
  ctx.fill();
}

function pathOf(pts: [number, number][]) {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  const total = cum[cum.length - 1];
  return {
    total,
    at(s: number): [number, number] {
      s = ((s % total) + total) % total;
      let i = 1;
      while (i < cum.length - 1 && cum[i] < s) i++;
      const k = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
      return [
        pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k,
        pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k,
      ];
    },
  };
}

// kuras gaismas daļas (sarkanā, zaļā, zilā) laiž cauri filtrs vai atstaro priekšmets
const KRASU_DALAS: Record<string, number[]> = {
  nav: [1, 1, 1], balts: [1, 1, 1], melns: [0, 0, 0], sarkans: [1, 0, 0], zals: [0, 1, 0], zils: [0, 0, 1],
  dzeltens: [1, 1, 0], ciana: [0, 1, 1], purpurs: [1, 0, 1],
};
const krasa = (v: number[], a = 1) => `rgba(${v.map((x) => Math.round(255 * x)).join(',')},${a})`;

function krasasNosaukums([r, g, b]: number[]): string {
  const m = Math.max(r, g, b);
  if (m < 0.05) return 'melna';
  const t = 0.35 * m;
  const k = `${+(r > t)}${+(g > t)}${+(b > t)}`;
  const tums = m < 0.5 ? 'tumši ' : '';
  if (k === '111') return Math.min(r, g, b) > 0.8 * m ? (m > 0.6 ? 'balta' : 'pelēka') : tums + 'gaiša';
  if (k === '110') return tums + (Math.min(r, g) < 0.75 * Math.max(r, g) ? (r > g ? 'oranža' : 'dzeltenzaļa') : 'dzeltena');
  return tums + ({ '100': 'sarkana', '010': 'zaļa', '001': 'zila', '011': 'ciāna (zilganzaļa)', '101': 'purpursarkana' } as Record<string, string>)[k];
}

export const sims: SimDef<any>[] = [
  /* ---------- Brīvā krišana ---------- */
  {
    id: 'freefall',
    icon: icon('drop', 24),
    title: 'Brīvā krišana',
    desc: 'Maini augstumu un gravitācijas paātrinājumu — vēro, kā mainās krišanas laiks.',
    theory: 'h = g·t²/2 · v = g·t',
    free: true,
    params: [
      { id: 'h', label: 'Augstums', unit: 'm', min: 0.1, max: 100000, step: 1, value: 45 },
      { id: 'g', label: 'Brīvās krišanas paātrinājums g', unit: 'm/s²', min: 0.1, max: 1000, step: 0.01, value: 9.81 },
    ],
    reset: () => ({ t: 0, hold: 0 }),
    step(st, p, dt) {
      const T = Math.sqrt((2 * p.h) / p.g);
      if (st.hold > 0) {
        st.hold -= dt;
        if (st.hold <= 0) st.t = 0;
        return;
      }
      st.t += dt;
      if (st.t >= T) {
        st.t = T;
        st.hold = 1.4;
      }
    },
    draw(ctx, W, H, p, st, c: Palette) {
      const gy = H - 30;
      const top = 40;
      const sc = (gy - 10 - top) / p.h;
      const x = W * 0.35;
      const T = Math.sqrt((2 * p.h) / p.g);
      line(ctx, 0, gy, W, gy, c.border, 2);
      const rawStep = p.h / 5 || 1;
      const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
      const norm = rawStep / mag;
      const stepM = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10) * mag;
      for (let m = 0; m <= p.h + stepM * 1e-6; m += stepM) {
        const y = gy - 10 - m * sc;
        line(ctx, W - 78, y, W - 60, y, c.muted, 1);
        text(ctx, `${qfmt(m)} m`, W - 54, y + 4, c.muted);
      }
      ctx.fillStyle = c.muted;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      const dtDot = Math.max(0.2, T / 40);
      for (let tk = 0; tk <= st.t; tk += dtDot) {
        const yh = Math.max(0, p.h - 0.5 * p.g * tk * tk);
        const py = gy - 10 - yh * sc;
        ctx.moveTo(x + 3, py);
        ctx.arc(x, py, 3, 0, PI * 2);
      }
      ctx.fill();
      ctx.globalAlpha = 1;
      const yh = Math.max(0, p.h - 0.5 * p.g * st.t * st.t);
      const y = gy - 10 - yh * sc;
      dot(ctx, x, y, 10, c.accent);
      const v = p.g * st.t;
      if (v > 0.3) arrow(ctx, x + 24, y, x + 24, y + Math.min(90, v * 3), c.warn);
    },
    read: (p, st) => {
      const T = Math.sqrt((2 * p.h) / p.g);
      return [
        ['Krišanas laiks', `${fmt(T)} s`],
        ['Ātrums zemē', `${fmt(p.g * T)} m/s`],
        ['Augstums tagad', `${fmt(Math.max(0, p.h - 0.5 * p.g * st.t * st.t))} m`],
        ['Ātrums tagad', `${fmt(p.g * st.t)} m/s`],
      ];
    },
  },

  /* ---------- Vienmērīga un paātrināta kustība ---------- */
  {
    id: 'motion',
    icon: icon('rocket', 24),
    title: 'Vienmērīga un paātrināta kustība',
    desc: 'Pēti un salīdzini vienmērīgu kustību (a = 0) ar paātrinātu kustību (a > 0) ceļa s(t) un ātruma v(t) grafikos.',
    theory: 'v = v₀ + a·t · s = v₀·t + a·t² / 2',
    free: true,
    params: [
      {
        id: 'rezims',
        type: 'select',
        label: 'Kustības veids',
        options: [
          ['salidzinat', 'Salīdzināt abas (a = 0 pret a > 0)'],
          ['vienmeriga', 'Vienmērīga kustība (a = 0)'],
          ['paatrinata', 'Paātrināta kustība (a > 0)'],
        ],
        value: 'salidzinat',
      },
      { id: 'v', label: 'Sākuma ātrums v₀', unit: 'm/s', min: 0, max: 100000, step: 1, value: 10 },
      { id: 'a', label: 'Paātrinājums a', unit: 'm/s²', min: 0, max: 10000, step: 0.5, value: 2 },
    ],
    reset: () => ({ t: 0 }),
    step(st, _p, dt) {
      st.t = Math.min(3600, st.t + dt);
    },
    isIdle: (st) => st.t >= 3600,
    draw(ctx, W, H, p, st, c: Palette) {
      const rez = p.rezims || 'salidzinat';
      const aEff = rez === 'vienmeriga' ? 0 : p.a;
      const tSpan = st.t > 20 ? Math.ceil(st.t / 20) * 20 : 20;
      const k = Math.min(1, st.t / tSpan);

      const sMax = Math.max(1, p.v * tSpan + 0.5 * aEff * tSpan * tSpan);
      const vMax = Math.max(1, p.v + aEff * tSpan);

      // Divi grafiki augšpusē: s(t) pa kreisi un v(t) pa labi
      const padL = 38;
      const padR = 14;
      const gap = W < 440 ? 28 : 42;
      const gw = Math.max(85, (W - padL - padR - gap) / 2);
      const gy0 = 122;
      const gh = 92;
      const gx1 = padL;
      const gx2 = padL + gw + gap;

      // 1) s–t grafiks
      line(ctx, gx1, gy0, gx1 + gw, gy0, c.muted, 1);
      line(ctx, gx1, gy0, gx1, gy0 - gh, c.muted, 1);
      text(ctx, 's (m)', gx1 - 4, gy0 - gh - 8, c.muted, 11);
      text(ctx, `${tSpan} s`, gx1 + gw - 16, gy0 + 13, c.muted, 10);

      if (rez === 'salidzinat' || rez === 'vienmeriga') {
        const s1End = p.v * tSpan;
        line(ctx, gx1, gy0, gx1 + gw, gy0 - (s1End / sMax) * gh, c.accent, 2.2);
        const s1Now = p.v * st.t;
        dot(ctx, gx1 + gw * k, gy0 - (s1Now / sMax) * gh, 5, c.accent);
      }
      if (rez === 'salidzinat' || rez === 'paatrinata') {
        ctx.strokeStyle = c.accent2;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let i = 0; i <= 28; i++) {
          const ti = (tSpan * i) / 28;
          const si = p.v * ti + 0.5 * aEff * ti * ti;
          const px = gx1 + (gw * i) / 28;
          const py = gy0 - (si / sMax) * gh;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        const s2Now = p.v * st.t + 0.5 * aEff * st.t * st.t;
        dot(ctx, gx1 + gw * k, gy0 - (s2Now / sMax) * gh, 5, c.warn);
      }

      // 2) v–t grafiks
      line(ctx, gx2, gy0, gx2 + gw, gy0, c.muted, 1);
      line(ctx, gx2, gy0, gx2, gy0 - gh, c.muted, 1);
      text(ctx, 'v (m/s)', gx2 - 4, gy0 - gh - 8, c.muted, 11);
      text(ctx, `${tSpan} s`, gx2 + gw - 16, gy0 + 13, c.muted, 10);

      if (rez === 'salidzinat' || rez === 'vienmeriga') {
        const py = gy0 - (p.v / vMax) * gh;
        line(ctx, gx2, py, gx2 + gw, py, c.accent, 2.2);
        dot(ctx, gx2 + gw * k, py, 5, c.accent);
      }
      if (rez === 'salidzinat' || rez === 'paatrinata') {
        const yStart = gy0 - (p.v / vMax) * gh;
        const yEnd = gy0 - ((p.v + aEff * tSpan) / vMax) * gh;
        line(ctx, gx2, yStart, gx2 + gw, yEnd, c.accent2, 2.4);
        const v2Now = p.v + aEff * st.t;
        dot(ctx, gx2 + gw * k, gy0 - (v2Now / vMax) * gh, 5, c.warn);
      }

      // Leģenda augšpusē pa labi
      if (rez === 'salidzinat') {
        text(ctx, '— Vienmērīga (a=0)', gx1 + 36, 16, c.accent, 10);
        text(ctx, '— Paātrināta', gx2 + 46, 16, c.accent2, 10);
      } else {
        text(ctx, rez === 'vienmeriga' ? 'Vienmērīga kustība (a = 0)' : `Paātrināta kustība (a = ${fmt(aEff)} m/s²)`, gx1 + 38, 16, rez === 'vienmeriga' ? c.accent : c.accent2, 11);
      }

      // 3) Ceļa josla ar auto
      const ry = H - 38;
      const x0 = 38;
      const rw = Math.max(120, W - 76);
      line(ctx, x0, ry + 14, x0 + rw, ry + 14, c.border, 3);
      const tickCount = W < 440 ? 3 : 4;
      for (let idx = 0; idx <= tickCount; idx++) {
        const dTick = (sMax * idx) / tickCount;
        const xx = x0 + (rw * idx) / tickCount;
        line(ctx, xx, ry + 14, xx, ry + 20, c.muted, 1);
        text(ctx, `${fmt(dTick)} m`, xx, ry + 32, c.muted, 10, 'center');
      }

      const zimetAuto = (sxPos: number, yBase: number, krasa: string, irPaatrinajums: boolean) => {
        const cx = x0 + rw * Math.min(1, Math.max(0, sxPos / sMax));
        ctx.fillStyle = krasa;
        ctx.fillRect(cx - 18, yBase - 14, 36, 12);
        ctx.fillRect(cx - 10, yBase - 23, 20, 9);
        dot(ctx, cx - 10, yBase - 2, 4, c.text);
        dot(ctx, cx + 10, yBase - 2, 4, c.text);
        if (irPaatrinajums && aEff > 0) {
          arrow(ctx, cx + 20, yBase - 10, cx + 38, yBase - 10, c.warn, 2);
        }
      };

      const s1 = p.v * st.t;
      const s2 = p.v * st.t + 0.5 * aEff * st.t * st.t;
      if (rez === 'salidzinat') {
        zimetAuto(s1, ry - 26, c.accent, false);
        zimetAuto(s2, ry + 10, c.accent2, true);
      } else if (rez === 'vienmeriga') {
        zimetAuto(s1, ry + 10, c.accent, false);
      } else {
        zimetAuto(s2, ry + 10, c.accent2, true);
      }
    },
    read: (p, st) => {
      const rez = p.rezims || 'salidzinat';
      const aEff = rez === 'vienmeriga' ? 0 : p.a;
      const s1 = p.v * st.t;
      const v2 = p.v + aEff * st.t;
      const s2 = p.v * st.t + 0.5 * aEff * st.t * st.t;
      if (rez === 'vienmeriga') {
        return [
          ['Laiks t', `${fmt(st.t)} s`],
          ['Ātrums v (nemainīgs)', `${fmt(p.v)} m/s`],
          ['Ceļš s = v₀·t', `${fmt(s1)} m`],
        ];
      }
      if (rez === 'paatrinata') {
        return [
          ['Laiks t', `${fmt(st.t)} s`],
          ['Ātrums v(t)', `${fmt(v2)} m/s`],
          ['Paātrinājums a', `${fmt(aEff)} m/s²`],
          ['Ceļš s(t)', `${fmt(s2)} m`],
        ];
      }
      return [
        ['Vienmērīgi: s₁', `${fmt(s1)} m (${fmt(p.v)} m/s)`],
        ['Paātrināti: s₂', `${fmt(s2)} m (${fmt(v2)} m/s)`],
        ['Starpība Δs', `${fmt(s2 - s1)} m`],
        ['Laiks t', `${fmt(st.t)} s`],
      ];
    },
  },

  /* ---------- Ņūtona likumi ---------- */
  {
    id: 'newton',
    icon: icon('force', 24),
    title: 'Ņūtona likumi',
    desc: 'Maini masu un spēkus — redzi, kā rodas paātrinājums (F = m·a).',
    theory: 'a = (F − Fberzes) / m',
    free: true,
    params: [
      { id: 'F', label: 'Vilcēja spēks F', unit: 'N', min: 0, max: 1000000, step: 1, value: 20 },
      { id: 'Fb', label: 'Berzes spēks', unit: 'N', min: 0, max: 1000000, step: 1, value: 6 },
      { id: 'm', label: 'Masa m', unit: 'kg', min: 0.1, max: 100000, step: 1, value: 4 },
    ],
    reset: () => ({ t: 0 }),
    step(st, _p, dt) {
      st.t = Math.min(3600, st.t + dt);
    },
    isIdle: (st, p) => st.t >= 3600 || p.F <= p.Fb,
    draw(ctx, W, H, p, st, c: Palette) {
      const a = Math.max(0, p.F - p.Fb) / p.m;
      const x = 0.5 * a * st.t * st.t;
      const gy = H - 80;
      const bw = Math.min(110, 42 + Math.log10(Math.max(1, p.m)) * 24);
      const bh = Math.min(82, 42 + Math.log10(Math.max(1, p.m)) * 14);
      line(ctx, 20, gy, W - 20, gy, c.border, 3);
      const xMax = Math.max(30, a * 6);
      const bx = 95 + (Math.min(x, xMax) / xMax) * Math.max(40, W - 270 - bw);
      ctx.fillStyle = c.accent2;
      ctx.fillRect(bx, gy - bh, bw, bh);
      text(ctx, `${qfmt(p.m)} kg`, bx + bw / 2, gy - bh / 2 + 4, '#fff', 13, 'center');
      const fMax = Math.max(p.F, p.Fb, 1);
      const fLen = p.F > 0 ? 18 + Math.min(110, (p.F / fMax) * 90) : 12;
      arrow(ctx, bx + bw, gy - bh / 2, bx + bw + fLen, gy - bh / 2, c.good);
      text(ctx, `F = ${qfmt(p.F)} N`, bx + bw + 10, gy - bh / 2 - 12, c.good, 12);
      if (p.Fb > 0) {
        const fbLen = 18 + Math.min(80, (p.Fb / fMax) * 70);
        arrow(ctx, bx, gy - 10, bx - fbLen, gy - 10, c.bad);
        text(ctx, `Fb = ${qfmt(p.Fb)} N`, bx - 10, gy + 20, c.bad, 12, 'right');
      }
      if (a === 0) {
        text(ctx, 'Vilcēja spēks nepārsniedz berzi — ķermenis paliek miera stāvoklī', W / 2, 40, c.warn, 14, 'center');
      }
    },
    read: (p, st) => {
      const a = Math.max(0, p.F - p.Fb) / p.m;
      return [
        ['Rezultējošais spēks', `${fmt(Math.max(0, p.F - p.Fb))} N`],
        ['Paātrinājums a', `${fmt(a)} m/s²`],
        ['Ātrums tagad', `${fmt(a * st.t)} m/s`],
        ['Ceļš', `${fmt(0.5 * a * st.t * st.t)} m`],
      ];
    },
  },

  /* ---------- Slīpā plakne ---------- */
  {
    id: 'incline',
    icon: icon('scale', 24),
    title: 'Slīpā plakne',
    desc: 'Maini slīpuma leņķi un berzi — vai kluči slīdēs?',
    theory: 'a = g·(sin α − μ·cos α)',
    params: [
      { id: 'ang', label: 'Leņķis α', unit: '°', min: 0, max: 89, step: 1, value: 30 },
      { id: 'mu', label: 'Berzes koeficients μ', unit: '', min: 0, max: 5, step: 0.01, value: 0.2 },
    ],
    reset: () => ({ s: 0, v: 0, hold: 0 }),
    acc: (p) => {
      const th = (p.ang * PI) / 180;
      return Math.max(0, 9.81 * (Math.sin(th) - p.mu * Math.cos(th)));
    },
    step(st, p, dt) {
      if (st.hold > 0) {
        st.hold -= dt;
        if (st.hold <= 0) {
          st.s = 0;
          st.v = 0;
        }
        return;
      }
      const a = this.acc!(p);
      st.v += a * dt;
      st.s += st.v * dt;
      if (st.s >= 5) {
        st.s = 5;
        st.hold = 1;
      }
    },
    isIdle(_st, p) {
      return this.acc!(p) === 0;
    },
    draw(ctx, W, H, p, st, c: Palette) {
      const th = Math.max(0.02, (p.ang * PI) / 180);
      const Lpx = Math.min((W - 120) / Math.cos(th), (H - 90) / Math.sin(th));
      const Bx = W - 50;
      const By = H - 40;
      const Ax = Bx - Lpx * Math.cos(th);
      const Ay = By - Lpx * Math.sin(th);
      ctx.fillStyle = 'rgba(139,92,246,.18)';
      ctx.beginPath();
      ctx.moveTo(Ax, Ay);
      ctx.lineTo(Bx, By);
      ctx.lineTo(Ax, By);
      ctx.closePath();
      ctx.fill();
      line(ctx, Ax, Ay, Bx, By, c.accent2, 3);
      line(ctx, Ax, By, Bx, By, c.border, 2);
      text(ctx, `α = ${p.ang}°`, Bx - 90, By - 8, c.text, 13);
      const d = 34 + (st.s * (Lpx - 70)) / 5;
      const px = Ax + d * Math.cos(th);
      const py = Ay + d * Math.sin(th);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(th);
      ctx.fillStyle = c.accent;
      ctx.fillRect(-20, -26, 40, 26);
      ctx.restore();
      if (this.acc!(p) === 0) {
        text(ctx, 'Berze notur kluci — tas nekustas', W / 2, 30, c.warn, 14, 'center');
      }
    },
    read(p, st) {
      const a = this.acc!(p);
      return [
        ['Paātrinājums', `${fmt(a)} m/s²`],
        ['Stāvoklis', a > 0 ? 'slīd' : 'stāv'],
        ['Ātrums', `${fmt(st.v)} m/s`],
        ['Nogrieztais ceļš', `${fmt(st.s)} m`],
      ];
    },
  },

  /* ---------- Svārsts ---------- */
  {
    id: 'pendulum',
    icon: icon('clock', 24),
    title: 'Svārsts',
    desc: 'Maini auklas garumu un gravitāciju — kā mainās svārstību periods?',
    theory: 'T = 2π·√(L / g)',
    params: [
      { id: 'L', label: 'Auklas garums L', unit: 'm', min: 0.1, max: 10000, step: 0.05, value: 1.5 },
      { id: 'g', label: 'Gravitācija g', unit: 'm/s²', min: 0.1, max: 1000, step: 0.01, value: 9.81 },
      { id: 'a0', label: 'Sākuma leņķis', unit: '°', min: 1, max: 89, step: 1, value: 30 },
    ],
    reset: (p) => ({ th: (p.a0 * PI) / 180, w: 0 }),
    step(st, p, dt) {
      const n = Math.max(8, Math.min(200, Math.ceil(dt * Math.sqrt(p.g / p.L) * 20)));
      const h = dt / n;
      for (let i = 0; i < n; i++) {
        st.w += (-p.g / p.L) * Math.sin(st.th) * h;
        st.th += st.w * h;
      }
    },
    draw(ctx, W, H, p, st, c: Palette) {
      const px = W / 2;
      const py = 30;
      const len = Math.min(H - 60, Math.max(48, 56 + Math.log10(Math.max(0.1, p.L) * 10) * ((H - 120) / 5)));
      line(ctx, px - 60, py, px + 60, py, c.muted, 3);
      const bx = px + len * Math.sin(st.th);
      const by = py + len * Math.cos(st.th);
      ctx.globalAlpha = 0.25;
      line(ctx, px, py, px, py + len, c.muted, 1);
      ctx.globalAlpha = 1;
      line(ctx, px, py, bx, by, c.text, 2);
      dot(ctx, bx, by, 16, c.accent2);
    },
    read: (p) => {
      const T = 2 * PI * Math.sqrt(p.L / p.g);
      return [
        ['Periods T', `${fmt(T)} s`],
        ['Frekvence f', `${fmt(1 / T)} Hz`],
        ['Piezīme', 'T aprēķināts mazu leņķu tuvinājumā'],
      ];
    },
  },

  /* ---------- Gaismas laušana ---------- */
  {
    id: 'refraction',
    icon: icon('eye', 24),
    title: 'Gaismas laušana',
    desc: 'Maini vides un krišanas leņķi — atrodi pilnīgo iekšējo atstarošanos.',
    theory: 'n₁·sin α = n₂·sin β',
    bezLaika: true,
    isStatic: true,
    params: [
      { id: 'n1', label: 'Laušanas koeficients n₁ (augšā)', unit: '', min: 1, max: 10, step: 0.01, value: 1 },
      { id: 'n2', label: 'Laušanas koeficients n₂ (lejā)', unit: '', min: 1, max: 10, step: 0.01, value: 1.5 },
      { id: 'al', label: 'Krišanas leņķis α', unit: '°', min: 0, max: 89, step: 1, value: 40 },
    ],
    reset: () => ({}),
    step() {},
    calc(p) {
      const a = (p.al * PI) / 180;
      const sb = (p.n1 * Math.sin(a)) / p.n2;
      return { a, sb, tir: sb > 1, b: sb > 1 ? null : Math.asin(sb) };
    },
    draw(ctx, W, H, p, _st, c: Palette) {
      const cx = W / 2;
      const cy = H / 2;
      const R = Math.min(W, H) / 2 - 24;
      const r = this.calc!(p);
      ctx.fillStyle = `rgba(59,130,255,${Math.min(0.42, 0.05 + 0.04 * (p.n1 - 1)).toFixed(3)})`;
      ctx.fillRect(0, 0, W, cy);
      ctx.fillStyle = `rgba(139,92,246,${Math.min(0.42, 0.05 + 0.04 * (p.n2 - 1)).toFixed(3)})`;
      ctx.fillRect(0, cy, W, H - cy);
      line(ctx, 0, cy, W, cy, c.border, 2);
      ctx.setLineDash([6, 6]);
      line(ctx, cx, cy - R, cx, cy + R, c.muted, 1);
      ctx.setLineDash([]);
      text(ctx, `n₁ = ${fmt(p.n1)}`, 14, 24, c.text, 14);
      text(ctx, `n₂ = ${fmt(p.n2)}`, 14, H - 14, c.text, 14);
      arrow(ctx, cx - R * Math.sin(r.a), cy - R * Math.cos(r.a), cx - 4 * Math.sin(r.a), cy - 4 * Math.cos(r.a), c.warn, 3);
      if (r.tir) {
        arrow(ctx, cx, cy, cx + R * Math.sin(r.a), cy - R * Math.cos(r.a), c.bad, 3);
      } else {
        arrow(ctx, cx, cy, cx + R * Math.sin(r.b), cy + R * Math.cos(r.b), c.good, 3);
      }
      text(ctx, 'α', cx - 40, cy - 30, c.warn, 14);
      if (!r.tir) text(ctx, 'β', cx + 22, cy + 42, c.good, 14);
      if (r.tir) text(ctx, 'Pilnīgā iekšējā atstarošanās!', cx, cy + 40, c.bad, 15, 'center');
    },
    read(p) {
      const r = this.calc!(p);
      const crit = p.n1 > p.n2 ? (Math.asin(p.n2 / p.n1) * 180) / PI : null;
      return [
        ['Laušanas leņķis β', r.tir ? 'nav (atstarošanās)' : `${fmt((r.b * 180) / PI)}°`],
        ['Kritiskais leņķis', crit ? `${fmt(crit)}°` : 'nav (n₁ ≤ n₂)'],
        ['n₁·sin α', fmt(p.n1 * Math.sin(r.a))],
        ['n₂·sin β', r.tir ? '—' : fmt(p.n2 * r.sb)],
      ];
    },
  },

  /* ---------- Viļņi ---------- */
  {
    id: 'waves',
    icon: icon('wave', 24),
    title: 'Viļņi',
    desc: 'Maini frekvenci, amplitūdu un ātrumu — redzi viļņa garumu un periodu.',
    theory: 'λ = v / f · T = 1 / f',
    params: [
      { id: 'f', label: 'Frekvence f', unit: 'Hz', min: 0.05, max: 10000, step: 0.1, value: 1 },
      { id: 'A', label: 'Amplitūda A', unit: 'cm', min: 0.1, max: 1000, step: 0.5, value: 5 },
      { id: 'v', label: 'Viļņa ātrums v', unit: 'm/s', min: 0.1, max: 100000, step: 0.5, value: 4 },
    ],
    reset: () => ({ t: 0 }),
    step(st, _p, dt) {
      st.t += dt;
    },
    draw(ctx, W, H, p, st, c: Palette) {
      const lam = p.v / p.f;
      const ox = 20;
      const viewMeters = Math.max(1e-6, lam * 3);
      const sc = (W - 40) / viewMeters;
      const my = H / 2;
      const ap = Math.min(H * 0.36, Math.max(12, 16 + Math.log10(Math.max(0.1, p.A) * 10) * 22));
      const visFreq = Math.min(3, Math.max(0.25, p.f));
      line(ctx, ox, my, W - 20, my, c.border, 1);
      ctx.strokeStyle = c.el;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 0; x <= W - 40; x += 2) {
        const y = my - ap * Math.sin(2 * PI * (x / sc / lam - visFreq * st.t));
        if (x) ctx.lineTo(ox + x, y);
        else ctx.moveTo(ox + x, y);
      }
      ctx.stroke();
      dot(ctx, ox, my - ap * Math.sin(2 * PI * (-visFreq * st.t)), 6, c.warn);
      const x0 = lam * (((0.25 + visFreq * st.t) % 1 + 1) % 1);
      if (x0 + lam <= viewMeters) {
        const xa = ox + x0 * sc;
        const xb = ox + (x0 + lam) * sc;
        const yy = my - ap - 22;
        line(ctx, xa, yy, xb, yy, c.warn, 2);
        text(ctx, `λ = ${fmt(lam)} m`, (xa + xb) / 2, yy - 6, c.warn, 13, 'center');
      }
      text(ctx, `A = ${fmt(p.A)} cm`, ox + 4, my - ap - 8, c.muted, 12);
    },
    read: (p) => [
      ['Periods T', `${fmt(1 / p.f)} s`],
      ['Viļņa garums λ', `${fmt(p.v / p.f)} m`],
      ['Frekvence f', `${fmt(p.f)} Hz`],
      ['Ātrums v', `${fmt(p.v)} m/s`],
    ],
  },

  /* ---------- Krāsu redze ---------- */
  {
    id: 'krasas',
    icon: icon('sun', 24),
    title: 'Krāsu redze',
    desc: 'Jauc sarkanu, zaļu un zilu gaismu, pieliec filtru un apgaismo priekšmetu — redzi, kādu krāsu uztver acs.',
    theory: 'sarkans + zaļš = dzeltens · sarkans + zils = purpursarkans · zaļš + zils = ciāna · visas trīs = balts',
    free: true,
    bezLaika: true,
    isStatic: true,
    params: [
      { id: 'R', label: 'Sarkanā lampa', unit: '%', min: 0, max: 100, step: 1, value: 100 },
      { id: 'G', label: 'Zaļā lampa', unit: '%', min: 0, max: 100, step: 1, value: 100 },
      { id: 'B', label: 'Zilā lampa', unit: '%', min: 0, max: 100, step: 1, value: 0 },
      { id: 'filtrs', type: 'select', label: 'Krāsu filtrs', options: [['nav', 'Nav filtra'], ['sarkans', 'Sarkans'], ['zals', 'Zaļš'], ['zils', 'Zils'], ['dzeltens', 'Dzeltens'], ['ciana', 'Ciāna'], ['purpurs', 'Purpursarkans']], value: 'nav' },
      { id: 'prieksmets', type: 'select', label: 'Priekšmets', options: [['balts', 'Balts'], ['sarkans', 'Sarkans'], ['zals', 'Zaļš'], ['zils', 'Zils'], ['dzeltens', 'Dzeltens'], ['melns', 'Melns']], value: 'balts' },
    ],
    reset: () => ({}),
    step() {},
    calc(p) {
      const lampas = [p.R / 100, p.G / 100, p.B / 100];
      const f = KRASU_DALAS[p.filtrs];
      const o = KRASU_DALAS[p.prieksmets];
      const pecFiltra = lampas.map((v, i) => v * f[i]);
      return { lampas, pecFiltra, redz: pecFiltra.map((v, i) => v * o[i]) };
    },
    draw(ctx, W, H, p, _st, c: Palette) {
      const r = this.calc!(p);
      // ekrāns ar trim lampām (aditīvā jaukšana)
      const ew = Math.min(W * 0.44, H - 24);
      ctx.fillStyle = '#0b0d12';
      ctx.fillRect(12, 12, ew, H - 24);
      const cx = 12 + ew / 2;
      const cy = 12 + (H - 24) / 2 - 8;
      const rr = ew * 0.24;
      ctx.globalCompositeOperation = 'lighter';
      [[-0.6, -0.4], [0.6, -0.4], [0, 0.62]].forEach(([dx, dy], i) => {
        const v = [0, 0, 0];
        v[i] = r.lampas[i];
        dot(ctx, cx + dx * rr, cy + dy * rr, rr, krasa(v));
      });
      ctx.globalCompositeOperation = 'source-over';
      text(ctx, 'Lampu gaisma uz ekrāna', cx, H - 22, '#e8ecf4', 13, 'center');
      // ceļš: lampas → filtrs → priekšmets → acs
      const x0 = 24 + ew + 16;
      const xs = (k: number) => x0 + (W - 24 - x0) * k;
      const y = H * 0.34;
      const yAcs = H * 0.72;
      const stars = (x1: number, y1: number, x2: number, y2: number, v: number[]) => {
        if (Math.max(...v) < 0.02) {
          ctx.setLineDash([4, 6]);
          line(ctx, x1, y1, x2, y2, c.muted, 1);
          ctx.setLineDash([]);
        } else line(ctx, x1, y1, x2, y2, krasa(v), 6);
      };
      stars(xs(0.06), y, xs(0.36), y, r.lampas);
      stars(xs(0.42), y, xs(0.74), y, r.pecFiltra);
      stars(xs(0.82), y + 26, xs(0.82), yAcs - 26, r.redz);
      dot(ctx, xs(0.06), y, 13, c.border);
      dot(ctx, xs(0.06), y, 10, krasa(r.lampas.map((v: number) => Math.max(v, 0.15))));
      text(ctx, 'Lampas', xs(0.06), y - 22, c.text, 12, 'center');
      const f = KRASU_DALAS[p.filtrs];
      ctx.fillStyle = p.filtrs === 'nav' ? 'rgba(180,190,210,0.15)' : krasa(f, 0.55);
      ctx.fillRect(xs(0.36), y - 34, xs(0.42) - xs(0.36), 68);
      ctx.strokeStyle = c.border;
      ctx.strokeRect(xs(0.36), y - 34, xs(0.42) - xs(0.36), 68);
      text(ctx, 'Filtrs', xs(0.39), y - 42, c.text, 12, 'center');
      dot(ctx, xs(0.82), y, 27, c.border);
      dot(ctx, xs(0.82), y, 25, krasa(r.redz));
      text(ctx, 'Priekšmets', xs(0.82), y - 34, c.text, 12, 'center');
      // acs
      const ax = xs(0.82);
      ctx.fillStyle = '#f4f6fa';
      ctx.strokeStyle = c.text;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(ax, yAcs + 8, 34, 18, 0, 0, PI * 2);
      ctx.fill();
      ctx.stroke();
      dot(ctx, ax, yAcs + 8, 13, krasa(r.redz.map((v: number) => Math.max(v, 0.12))));
      dot(ctx, ax, yAcs + 8, 5, '#000');
      text(ctx, `Acs redz: ${krasasNosaukums(r.redz)}`, ax, yAcs + 46, c.text, 14, 'center');
      // konusiņi
      const nos = ['L (sarkanais)', 'M (zaļais)', 'S (zilais)'];
      const bh = H * 0.32;
      r.redz.forEach((v: number, i: number) => {
        const bx = xs(0.06) + i * 38;
        const by = H - 30;
        ctx.strokeStyle = c.border;
        ctx.strokeRect(bx, by - bh, 24, bh);
        const k = [0, 0, 0];
        k[i] = 1;
        ctx.fillStyle = krasa(k);
        ctx.fillRect(bx, by - bh * v, 24, bh * v);
        text(ctx, nos[i][0], bx + 12, by + 16, c.text, 12, 'center');
      });
      text(ctx, 'Acs konusiņi', xs(0.06), H - 30 - bh - 10, c.text, 12);
    },
    read(p) {
      const r = this.calc!(p);
      const proc = (v: number) => `${Math.round(v * 100)}%`;
      return [
        ['Lampu gaismas krāsa', krasasNosaukums(r.lampas)],
        ['Pēc filtra', krasasNosaukums(r.pecFiltra)],
        ['Acs redz', krasasNosaukums(r.redz)],
        ['Konusiņi L / M / S', r.redz.map(proc).join(' / ')],
      ];
    },
  },

  /* ---------- Elektriskā ķēde (DC / AC + pievienojami moduļi) ---------- */
  {
    id: 'circuit',
    icon: icon('circuit', 24),
    title: 'Elektriskā ķēde (DC / AC)',
    desc: 'Pievieno rezistorus, spuldzes, slēdžus, drošinātāju, kondensatoru, spoli vai diodi — virknē vai paralēli, līdzstrāvā un maiņstrāvā.',
    theory: 'I = U / Z · P = U·I',
    free: true,
    bezLaika: true,
    params: [],
    reset: () => ({}),
    step() {},
    draw() {},
    read: () => [],
    customMount(box) {
      const sakne = createRoot(box);
      sakne.render(createElement(MainstravaSim, { sakumaRezims: 'ac' }));
      return () => sakne.unmount();
    },
  },
];

export const simEQ: Record<string, SimEqFn> = {
  freefall: (p, st) => {
    const T = Math.sqrt((2 * p.h) / p.g);
    const t = st.t;
    return [
      ['Krišanas laiks', 't = √(2·h / g)', `t = √(2·${qfmt(p.h)} / ${qfmt(p.g)}) = ${qfmt(T)} s`],
      ['Ātrums zemē', 'v = g·t', `v = ${qfmt(p.g)} · ${qfmt(T)} = ${qfmt(p.g * T)} m/s`],
      ['Nokrītošais ceļš tagad', 's = g·t² / 2', `s = ${qfmt(p.g)} · ${qfmt(t)}² / 2 = ${qfmt((p.g * t * t) / 2)} m`],
    ];
  },
  motion: (p, st) => {
    const rez = p.rezims || 'salidzinat';
    const aEff = rez === 'vienmeriga' ? 0 : p.a;
    const t = st.t;
    const vNow = p.v + aEff * t;
    const s1 = p.v * t;
    const s2 = p.v * t + 0.5 * aEff * t * t;
    if (rez === 'vienmeriga') {
      return [
        ['Ceļš (vienmērīga kustība)', 's = v₀·t', `s = ${qfmt(p.v)} · ${qfmt(t)} = ${qfmt(s1)} m`],
        ['Ātrums (nemainīgs)', 'v = s / t', `v = ${qfmt(s1)} / ${qfmt(t || 1)} = ${qfmt(p.v)} m/s`],
      ];
    }
    return [
      ['Ātrums paātrinātā kustībā', 'v = v₀ + a·t', `v = ${qfmt(p.v)} + ${qfmt(aEff)} · ${qfmt(t)} = ${qfmt(vNow)} m/s`],
      ['Ceļš paātrinātā kustībā', 's = v₀·t + a·t² / 2', `s = ${qfmt(p.v)}·${qfmt(t)} + ${qfmt(aEff)}·${qfmt(t)}² / 2 = ${qfmt(s2)} m`],
      ['Ceļš vienmērīgā kustībā (a = 0)', 's₁ = v₀·t', `s₁ = ${qfmt(p.v)} · ${qfmt(t)} = ${qfmt(s1)} m`],
    ];
  },
  newton: (p, st) => {
    const Fr = Math.max(0, p.F - p.Fb);
    const a = Fr / p.m;
    return [
      ['Rezultējošais spēks', 'Frez = F − Fb', `Frez = ${qfmt(p.F)} − ${qfmt(p.Fb)} = ${qfmt(Fr)} N`],
      ['Paātrinājums', 'a = Frez / m', `a = ${qfmt(Fr)} / ${qfmt(p.m)} = ${qfmt(a)} m/s²`],
      ['Ātrums tagad', 'v = a·t', `v = ${qfmt(a)} · ${qfmt(st.t)} = ${qfmt(a * st.t)} m/s`],
      ['Ceļš tagad', 's = a·t² / 2', `s = ${qfmt(a)} · ${qfmt(st.t)}² / 2 = ${qfmt((a * st.t * st.t) / 2)} m`],
    ];
  },
  incline: (p) => {
    const th = rad(p.ang);
    const raw = 9.81 * (Math.sin(th) - p.mu * Math.cos(th));
    return [
      ['Paātrinājums', 'a = g·(sin α − μ·cos α)', `a = 9,81 · (sin ${p.ang}° − ${qfmt(p.mu)} · cos ${p.ang}°) = ${qfmt(raw)} m/s²${raw <= 0 ? ' → klucis paliek vietā' : ''}`],
      ['Vai klucis slīdēs?', 'slīd, ja tg α > μ', `tg ${p.ang}° = ${qfmt(Math.tan(th))}${Math.tan(th) > p.mu ? ' > ' : ' ≤ '}${qfmt(p.mu)}${Math.tan(th) > p.mu ? ' → slīd' : ' → neslīd'}`],
    ];
  },
  pendulum: (p) => {
    const T = 2 * PI * Math.sqrt(p.L / p.g);
    return [
      ['Svārstību periods', 'T = 2π·√(L / g)', `T = 2π · √(${qfmt(p.L)} / ${qfmt(p.g)}) = ${qfmt(T)} s`],
      ['Frekvence', 'f = 1 / T', `f = 1 / ${qfmt(T)} = ${qfmt(1 / T)} Hz`],
    ];
  },
  refraction: (p) => {
    const sb = (p.n1 * Math.sin(rad(p.al))) / p.n2;
    const out: [string, string, string][] = [
      ['Snella likums', 'n₁·sin α = n₂·sin β', `${qfmt(p.n1)} · sin ${p.al}° = ${qfmt(p.n2)} · sin β`],
    ];
    if (sb > 1) {
      out.push(['Lauztais stars', 'sin β = n₁·sin α / n₂', `sin β = ${qfmt(sb)} > 1 → pilnīgā iekšējā atstarošanās`]);
    } else {
      out.push(['Lauztais stars', 'sin β = n₁·sin α / n₂', `sin β = ${qfmt(sb)} → β = ${qfmt(deg(Math.asin(sb)))}°`]);
    }
    if (p.n1 > p.n2) {
      out.push(['Kritiskais leņķis', 'sin α₍kr₎ = n₂ / n₁', `α₍kr₎ = ${qfmt(deg(Math.asin(p.n2 / p.n1)))}°`]);
    }
    return out;
  },
  krasas: (p) => {
    const nos = ['sarkanā', 'zaļā', 'zilā'];
    const iesl = [p.R, p.G, p.B].map((v, i) => (v > 0 ? `${nos[i]} ${v}%` : '')).filter(Boolean);
    return [
      ['Gaismas saskaitīšana', 'krāsa = sarkanā + zaļā + zilā', iesl.length ? iesl.join(' + ') : 'visas lampas izslēgtas → tumsa'],
      ['Filtrs', 'laiž cauri tikai savas krāsas gaismu', p.filtrs === 'nav' ? 'filtra nav' : 'pārējās krāsas filtrs aiztur'],
      ['Priekšmets', 'atstaro savu krāsu, pārējo absorbē', p.prieksmets === 'melns' ? 'melns absorbē visu gaismu' : 'acs redz tikai atstaroto gaismu'],
    ];
  },
  waves: (p) => [
    ['Periods', 'T = 1 / f', `T = 1 / ${qfmt(p.f)} = ${qfmt(1 / p.f)} s`],
    ['Viļņa garums', 'λ = v / f', `λ = ${qfmt(p.v)} / ${qfmt(p.f)} = ${qfmt(p.v / p.f)} m`],
    ['Viļņa ātrums', 'v = λ·f', `v = ${qfmt(p.v / p.f)} · ${qfmt(p.f)} = ${qfmt(p.v)} m/s`],
  ],
};

export function registerSim(sim: SimDef<any>, eqFn?: SimEqFn): void {
  sims.push(sim);
  if (eqFn) simEQ[sim.id] = eqFn;
}

export function mountSim(sim: SimDef<any>, box: HTMLElement): CleanupFn {
  if (sim.customMount) return sim.customMount(box);
  const p: Record<string, any> = {};
  sim.params.forEach((q) => {
    p[q.id] = q.value;
  });

  box.innerHTML =
    '<div class="sim-wrap"><div class="sim-side"><div class="card simcalc" id="simcalc"></div></div>' +
    '<div class="sim-main"><canvas class="sim"></canvas><div class="row mt">' +
    (sim.isStatic ? '' : '<button class="btn" id="pp">Pauze</button>') +
    '<button class="btn" id="rs">↻ No sākuma</button></div></div></div>';

  const cv = $<HTMLCanvasElement>('canvas', box)!;
  const ctx = cv.getContext('2d')!;
  const calcBox = $<HTMLElement>('#simcalc', box)!;
  calcBox.innerHTML =
    '<h2 style="margin:0 0 6px">Kalkulators</h2><p class="muted" style="margin:0 0 10px">Maini lielumus — simulācija atjaunosies automātiski.</p>' +
    '<div class="simcalc-fields" id="simcalc-fields"></div><div id="simcalc-result" class="mt"></div>';

  const calcFields = $<HTMLElement>('#simcalc-fields', calcBox)!;
  const calcResult = $<HTMLElement>('#simcalc-result', calcBox)!;

  calcFields.innerHTML =
    sim.params
      .map((q) =>
        q.type === 'select'
          ? `<label class="f">${esc(q.label)}<select data-cp="${q.id}">${q.options
              .map((o) => `<option value="${esc(o[0])}"${o[0] === q.value ? ' selected' : ''}>${esc(o[1])}</option>`)
              .join('')}</select></label>`
          : `<label class="f">${esc(q.label)} (${esc(q.unit || 'bez mērvienības')})<input type="number" data-cp="${q.id}" min="${q.min}" max="${q.max}" step="${q.step}" value="${q.value}"></label>`
      )
      .join('') +
    (sim.bezLaika ? '' : '<label class="f">Laiks t (s)<input type="number" data-cp="calcTime" min="0" max="3600" step="0.1" value="1"></label>');

  let st = sim.reset(p);
  let running = !sim.isStatic;
  let elapsed = 0;
  let calcError = false;
  let lastRender = 0;
  let last = performance.now();
  let raf = 0;
  let W = 600;
  const H = 250;

  // Targeted DOM nodes for zero-thrash readout/equation updates
  let readoutNodes: { labelEl: HTMLElement; valEl: HTMLElement; prevVal: string; prevLabel: string }[] = [];
  let eqNodes: { numEl: HTMLElement; prevNum: string }[] = [];
  let skeletonBuilt = false;

  function fit(): void {
    const w = cv.parentElement?.clientWidth || 600;
    const d = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(w * d);
    cv.height = Math.round(H * d);
    cv.style.height = `${H}px`;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    W = w;
    drawOnce();
  }

  const ro = typeof ResizeObserver !== 'undefined' && cv.parentElement
    ? new ResizeObserver(() => fit())
    : null;
  if (ro && cv.parentElement) ro.observe(cv.parentElement);
  else window.addEventListener('resize', fit);

  function stateAtTime(params: Record<string, any>, seconds: number) {
    const next = sim.reset(params);
    if (sim.id === 'freefall') next.t = Math.min(seconds, Math.sqrt((2 * params.h) / params.g));
    else if (sim.id === 'motion' || sim.id === 'newton') next.t = seconds;
    else if (sim.id === 'incline') {
      const a = sim.acc!(params);
      next.v = a * seconds;
      next.s = Math.min(5, 0.5 * a * seconds * seconds);
    } else if (sim.id === 'pendulum') {
      const Tapprox = 2 * PI * Math.sqrt(params.L / params.g);
      const eff = seconds > 60 && isFinite(Tapprox) && Tapprox > 0 ? seconds % Tapprox : seconds;
      const count = Math.max(120, Math.min(2400, Math.ceil(eff * Math.sqrt(params.g / params.L) * 20)));
      const dt = count ? eff / count : 0;
      for (let i = 0; i < count; i++) sim.step(next, params, dt);
    } else if (sim.id === 'waves') next.t = seconds;
    else if (sim.id === 'circuit') {
      const r = sim.calc!(params);
      next.o1 = Math.min(300, 25 + 35 * r.I1) * seconds;
      next.o2 = Math.min(300, 25 + 35 * r.I2) * seconds;
    }
    return next;
  }

  function timeOf(): number {
    if (sim.id === 'freefall' || sim.id === 'motion' || sim.id === 'newton' || sim.id === 'waves') return st.t || 0;
    if (sim.id === 'incline') {
      const a = sim.acc!(p);
      return a > 0 ? st.v / a : 0;
    }
    return elapsed;
  }

  function computeReadoutAndEq(): { values: [string, string][]; eqs: [string, string, string][] } {
    const t = timeOf();
    const values = sim.read(p, st);
    if (!sim.bezLaika && !values.some((v) => /^Laiks/.test(v[0]))) values.push(['Laiks t', `${fmt(t)} s`]);
    if (sim.id === 'pendulum') values.push(['Svārstību skaits', fmt(t / (2 * PI * Math.sqrt(p.L / p.g)))]);
    if (sim.id === 'waves') values.push(['Svārstību skaits', fmt(t * p.f)]);
    if (sim.id === 'circuit') values.push(['Elektriskais lādiņš Q = I·t', `${fmt(sim.calc!(p).I * t)} C`]);
    const eqFn = simEQ[sim.id];
    const eqs = eqFn ? eqFn(p, st) : [];
    return { values, eqs };
  }

  function buildResultSkeleton(values: [string, string][], eqs: [string, string, string][]): void {
    calcResult.innerHTML =
      '<h3 style="margin:10px 0 6px">Rezultāti</h3><div class="readout simcalc-results">' +
      values.map((v) => `<div><small>${esc(v[0])}</small><b>${esc(v[1])}</b></div>`).join('') +
      '</div><div class="eqs simcalc-equations">' +
      (eqs.length
        ? "<h3 style='margin:0 0 8px'>Formulas un aprēķins</h3>" +
          eqs
            .map((r) => `<div class="eq"><small>${esc(r[0])}</small><div class="formula">${esc(r[1])}</div><div class="eqnum">${esc(r[2])}</div></div>`)
            .join('')
        : '') +
      '</div>';

    const divs = Array.from(calcResult.querySelectorAll<HTMLElement>('.simcalc-results > div'));
    readoutNodes = divs.map((div, idx) => ({
      labelEl: div.querySelector('small')!,
      valEl: div.querySelector('b')!,
      prevLabel: values[idx]?.[0] ?? '',
      prevVal: values[idx]?.[1] ?? '',
    }));
    const eqDivs = Array.from(calcResult.querySelectorAll<HTMLElement>('.simcalc-equations .eqnum'));
    eqNodes = eqDivs.map((numEl, idx) => ({
      numEl,
      prevNum: eqs[idx]?.[2] ?? '',
    }));
    skeletonBuilt = true;
  }

  function renderResults(force = false): void {
    if (calcError) return;
    const { values, eqs } = computeReadoutAndEq();
    if (!skeletonBuilt || force || values.length !== readoutNodes.length || eqs.length !== eqNodes.length) {
      buildResultSkeleton(values, eqs);
    } else {
      for (let i = 0; i < values.length; i++) {
        const node = readoutNodes[i];
        if (values[i][0] !== node.prevLabel) {
          node.labelEl.textContent = values[i][0];
          node.prevLabel = values[i][0];
        }
        if (values[i][1] !== node.prevVal) {
          node.valEl.textContent = values[i][1];
          node.prevVal = values[i][1];
        }
      }
      for (let i = 0; i < eqs.length; i++) {
        const node = eqNodes[i];
        if (eqs[i][2] !== node.prevNum) {
          node.numEl.textContent = eqs[i][2];
          node.prevNum = eqs[i][2];
        }
      }
    }

    const tf = $<HTMLInputElement>('[data-cp="calcTime"]', calcBox);
    if (running && tf && document.activeElement !== tf) {
      tf.value = String(Math.round(Math.min(timeOf(), 3600) * 10) / 10);
    }
  }

  function drawOnce(): void {
    ctx.clearRect(0, 0, W, H);
    sim.draw(ctx, W, H, p, st, getPalette());
  }

  function stopLoop(): void {
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  function startLoop(): void {
    if (raf || !running || sim.isStatic || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function setRunning(on: boolean): void {
    running = on && !sim.isStatic;
    const pp = $<HTMLButtonElement>('#pp', box);
    if (pp) pp.textContent = running ? 'Pauze' : 'Atsākt';
    if (running) startLoop();
    else stopLoop();
  }

  function frame(now: number): void {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (running) {
      sim.step(st, p, dt);
      elapsed += dt;
    }
    if (now - lastRender > 100) {
      lastRender = now;
      renderResults();
    }
    drawOnce();
    if (running && !sim.isStatic && !document.hidden && !(sim.isIdle && sim.isIdle(st, p))) {
      raf = requestAnimationFrame(frame);
    } else if (sim.isIdle && sim.isIdle(st, p)) {
      renderResults();
    }
  }

  function updateFromCalculator(e?: Event): void {
    const next: Record<string, any> = {};
    for (const q of sim.params) {
      const field = $<HTMLInputElement | HTMLSelectElement>(`[data-cp="${q.id}"]`, calcBox)!;
      if (q.type === 'select') {
        next[q.id] = field.value;
      } else {
        const value = parseNum(field.value);
        if (!isFinite(value) || value < q.min || value > q.max) {
          calcError = true;
          skeletonBuilt = false;
          calcResult.innerHTML = `<p class="no">„${esc(q.label)}” jābūt robežās no ${fmt(q.min)} līdz ${fmt(q.max)}.</p>`;
          return;
        }
        next[q.id] = value;
      }
    }
    const timeField = $<HTMLInputElement>('[data-cp="calcTime"]', calcBox);
    const timeValue = timeField ? parseNum(timeField.value) : 0;
    if (timeField && (!isFinite(timeValue) || timeValue < 0 || timeValue > 3600)) {
      calcError = true;
      skeletonBuilt = false;
      calcResult.innerHTML = '<p class="no">Laikam jābūt no 0 līdz 3600 sekundēm.</p>';
      return;
    }
    calcError = false;
    Object.assign(p, next);
    const targetCp = (e?.target as HTMLElement | null)?.dataset?.cp;
    if (targetCp === 'calcTime') {
      elapsed = timeValue;
      st = stateAtTime(p, timeValue);
      setRunning(false);
    } else {
      st = sim.reset(p);
      elapsed = 0;
      setRunning(!sim.isStatic);
    }
    renderResults(true);
    drawOnce();
  }

  calcFields.addEventListener('input', updateFromCalculator);
  calcFields.addEventListener('change', updateFromCalculator);

  const ppBtn = $<HTMLButtonElement>('#pp', box);
  if (ppBtn) ppBtn.onclick = () => setRunning(!running);

  $<HTMLButtonElement>('#rs', box)!.onclick = () => {
    calcFields.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-cp]').forEach((field) => {
      const q = sim.params.find((x) => x.id === field.dataset.cp);
      if (q) field.value = String(q.value);
      else if (field.dataset.cp === 'calcTime') field.value = '1';
    });
    updateFromCalculator();
  };

  const onVis = () => {
    if (document.hidden) stopLoop();
    else if (running) startLoop();
  };
  document.addEventListener('visibilitychange', onVis);

  const onThemeChange = () => drawOnce();
  window.addEventListener('fz:theme', onThemeChange);

  fit();
  updateFromCalculator();

  return () => {
    stopLoop();
    ro?.disconnect();
    window.removeEventListener('resize', fit);
    document.removeEventListener('visibilitychange', onVis);
    window.removeEventListener('fz:theme', onThemeChange);
  };
}

export function renderSimsView(root: HTMLElement, rest: string[]): CleanupFn | void {
  const rawId = rest[0];
  const id = rawId === 'mainstrava' ? 'circuit' : rawId;
  const sim = sims.find((s) => s.id === id);
  if (!sim) {
    store.visit({ route: 'simulacijas', title: 'Simulācijas' });
    const flags = store.get().flags;
    root.innerHTML =
      '<div class="page-head"><h1>Simulācijas</h1><p>Eksperimentē ar fizikas likumiem: maini parametrus un redzi rezultātu uzreiz.</p></div>' +
      `<div class="grid auto">${sims
        .map((s) => {
          const locked = isSimLocked(s);
          const status = locked
            ? `<span>${icon('lock', 13)} Pro</span>`
            : flags[`sim:${s.id}`]
              ? '<span class="ok">✓ Izmēģināts</span>'
              : '<span>Bezmaksas</span>';
          return (
            `<a class="card link sim-card${locked ? ' locked' : ''}" href="#/simulacijas/${s.id}"><div class="icon-lg">${s.icon}</div><h3>${esc(s.title)}</h3>` +
            `<div class="meta-line"><code>${esc(s.theory)}</code><span aria-hidden="true">·</span>${status}</div>` +
            `<p class="muted">${esc(s.desc)}</p></a>`
          );
        })
        .join('')}</div>`;
    return;
  }
  store.visit({ route: `simulacijas/${id}`, title: `Simulācija: ${sim.title}` });
  if (isSimLocked(sim)) {
    root.innerHTML =
      `<div class="crumbs"><a href="#/simulacijas">Visas simulācijas</a></div>` +
      `<div class="page-head"><h1>${esc(sim.title)}</h1><p>${esc(sim.desc)}</p></div>` +
      `<div class="card">${renderPaywallGate({
        title: `Simulācija „${sim.title}”`,
        subtitle: 'Pirmās trīs simulācijas ir pieejamas bez maksas. Šī interaktīvā simulācija ar tiešsaistes formulām ir pieejama ar Physix Pro.',
        preview: sim.theory,
      })}</div>`;
    return;
  }
  store.flag(`sim:${id}`, 5, 'simulācija');
  root.innerHTML =
    `<div class="crumbs"><a href="#/simulacijas">Visas simulācijas</a></div>` +
    `<div class="page-head"><h1>${esc(sim.title)}</h1><p>${esc(sim.desc)}</p></div><div id="simbox"></div>`;
  return mountSim(sim, $<HTMLElement>('#simbox', root)!);
}
