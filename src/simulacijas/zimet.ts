import { fmt } from '../core/store';
import type { CleanupFn, Palette } from '../types';

export const PI = Math.PI;

export function line(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, col: string, w = 1): void {
  ctx.strokeStyle = col;
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, col: string): void {
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, PI * 2);
  ctx.fill();
}

export function text(
  ctx: CanvasRenderingContext2D,
  t: string,
  x: number,
  y: number,
  col: string,
  size = 12,
  align: CanvasTextAlign = 'left',
): void {
  ctx.fillStyle = col;
  ctx.font = `${size}px "Chakra Petch", sans-serif`;
  ctx.textAlign = align;
  ctx.fillText(t, x, y);
}

export function arrow(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, col: string, w = 3): void {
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

export const krasa = (v: number[], a = 1) => `rgba(${v.map((x) => Math.round(255 * x)).join(',')},${a})`;

/** Grafika asis ar nosaukumiem; atgriež funkciju, kas pārvērš (x, y) vērtības pikseļos. */
export function asis(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  w: number,
  h: number,
  xMax: number,
  yMin: number,
  yMax: number,
  xNos: string,
  yNos: string,
  c: Palette,
): (x: number, y: number) => [number, number] {
  line(ctx, x0, y0 + h, x0 + w, y0 + h, c.muted, 1);
  line(ctx, x0, y0, x0, y0 + h, c.muted, 1);
  text(ctx, xNos, x0 + w, y0 + h + 14, c.muted, 11, 'right');
  text(ctx, yNos, x0 + 4, y0 - 4, c.muted, 11);
  return (x, y) => [x0 + (x / xMax) * w, y0 + h - ((y - yMin) / (yMax - yMin)) * h];
}

/** Līkne no punktu masīva. */
export function likne(ctx: CanvasRenderingContext2D, pts: [number, number][], col: string, w = 2.5): void {
  ctx.strokeStyle = col;
  ctx.lineWidth = w;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
}

/** Izsauc maina, kad elements ienāk ekrānā vai to atstāj; atgriež novērošanas beigšanu. */
export function redzamiba(el: Element, maina: (redzams: boolean) => void): CleanupFn {
  const io = new IntersectionObserver((e) => maina(e.at(-1)!.isIntersecting));
  io.observe(el);
  return () => io.disconnect();
}

/** Atkārtojams "nejaušs" skaitlis 0…1 pēc indeksa (daļiņu izkaisīšanai bez lēkāšanas). */
export const rnd = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** Kāpinātājs augšrakstā: -12 → ⁻¹². */
export const sup = (n: number) =>
  String(n)
    .replace('-', '⁻')
    .replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]);

/** Skaitlis formā a·10ⁿ ar z zīmīgajiem cipariem; ja 10ⁿ ir starp no un lidz, – parastā pierakstā. */
export function zin(x: number, z = 3, no = 0, lidz = 0): string {
  if (x === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)) + 1e-9);
  return e >= no && e < lidz ? fmt(+x.toPrecision(z)) : `${fmt(+(x / 10 ** e).toPrecision(z))}·10${sup(e)}`;
}

/** Redzamās gaismas krāsa pēc viļņa garuma (nm). */
export const vilnKrasa = (nm: number, a = 1) => `hsla(${Math.round(Math.max(0, Math.min(270, ((700 - nm) / 300) * 270)))},90%,55%,${a})`;
console.assert(sup(-12) === '⁻¹²' && zin(0) === '0');
