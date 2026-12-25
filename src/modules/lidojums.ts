// Sākumlapas lidojums: ritinot kuģis no augšējās planētas pa līkumotu trasi lido garām klašu planētām un nosēžas lapas beigās
import type { CleanupFn } from '../types';
import { mazKustibas, planeta } from './spele';

type Punkts = [number, number];
const jaukt = (a: number, b: number, k: number) => a + (b - a) * k;
const robezas = (k: number) => Math.min(1, Math.max(0, k));

/** Trases x augstumā y: no punkta uz punktu pāriet gludi. */
const trasesX = (trase: Punkts[], y: number): number => {
  const i = Math.max(1, trase.findIndex((p) => p[1] >= y));
  const [[xa, ya], [xb, yb]] = [trase[i - 1], trase[i]];
  const k = robezas((y - ya) / (yb - ya));
  return jaukt(xa, xb, k * k * (3 - 2 * k));
};
console.assert([0, 5, 10, 20].map((y) => trasesX([[0, 0], [8, 10], [2, 20]], y)).join() === '0,4,8,2');

/** Klašu planētas starp sākumlapas sadaļām; katra ved uz savu klasi nodarbību kartē. */
export const pietura = (...temati: string[]): string =>
  `<div class="pietura">${temati
    .map((id) => `<a href="/kurss/${id.split('.')[0]}">${planeta(id, 92)}<b>${id.split('.')[0]}. klase</b></a>`)
    .join('')}</div>`;

export function lidojums(root: HTMLElement): CleanupFn {
  root.insertAdjacentHTML(
    'beforeend',
    '<svg class="trase" aria-hidden="true"><polyline/><polyline class="gaita"/></svg><img class="kugis" src="/logo.svg" alt="" />',
  );
  const [cels, gaita] = root.querySelectorAll('.trase polyline');
  const kugis = root.querySelector<HTMLElement>('.kugis')!;
  const planetas = [...root.querySelectorAll<HTMLElement>('.pietura a')];
  let trase: Punkts[] = [],
    planetuY: number[] = [],
    s = 0, // ritinājums, kuram kuģis seko ar nelielu aizturi, lai slīdētu, nevis lēkātu
    pirms = 0,
    raf = 0;
  const linija = (lidz: number) => {
    const p: string[] = [];
    for (let y = trase[0][1]; y < lidz; y += 4) p.push(`${trasesX(trase, y).toFixed(1)},${y.toFixed(1)}`);
    return p.join(' ');
  };

  const zimet = (ms: number) => {
    const mierigi = mazKustibas();
    const merkis = mierigi ? 0 : Math.max(0, scrollY);
    s = mierigi || Math.abs(merkis - s) < 0.5 ? merkis : jaukt(s, merkis, 1 - Math.exp(-Math.min(50, ms - pirms) / 110));
    pirms = ms;
    const p = robezas(s / (document.documentElement.scrollHeight - innerHeight || 1));
    const k = robezas(s / 250); // 0 – riņķo ap planētu, 1 – lido pa trasi
    const [x0, y0] = trase[0];
    const yt = jaukt(y0, trase.at(-1)![1], p);
    const xt = trasesX(trase, yt);
    const lenkis = mierigi ? -1 : (ms / 16000) * 2 * Math.PI;
    const x = jaukt(x0 + 88 * Math.cos(lenkis), xt, k);
    const y = jaukt(y0 + 88 * Math.sin(lenkis), yt, k);
    const pret = Math.atan2(80, trasesX(trase, yt + 40) - trasesX(trase, yt - 40)); // vidējais virziens, lai līkumos nerausta
    const rinki = lenkis + Math.PI / 2;
    // īsākais pagrieziens no riņķa uz trasi; beigās nosēžas ar degunu uz augšu
    const lido = rinki + Math.atan2(Math.sin(pret - rinki), Math.cos(pret - rinki)) * k;
    const virziens = p > 0.93 ? jaukt(pret, -Math.PI / 2, (p - 0.93) / 0.07) : lido;
    kugis.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${virziens}rad)`;
    kugis.style.zIndex = k < 1 ? '1' : '-1'; // lidojumā aiz kartītēm, lai neaizsedz tekstu
    gaita.setAttribute('points', k ? `${linija(yt)} ${x},${y}` : '');
    planetas.forEach((a, i) => a.style.setProperty('--tuvu', String(mierigi ? 0.5 : robezas(1 - Math.abs(planetuY[i] - yt) / 320))));
    raf = (k < 1 || s !== merkis) && !mierigi ? requestAnimationFrame(zimet) : 0;
  };
  const kustet = () => {
    raf ||= requestAnimationFrame(zimet);
  };

  const merit = () => {
    const r = root.getBoundingClientRect();
    const kur = (el: Element) => {
      const b = el.getBoundingClientRect();
      return { x: b.x + b.width / 2 - r.x, y: b.y + b.height / 2 - r.y, augsa: b.y - r.y, apaksa: b.bottom - r.y, labi: b.right - r.x };
    };
    const mala = parseFloat(getComputedStyle(root).paddingLeft) / 2;
    const sakums = kur(root.querySelector('.start-planeta')!);
    const beigas = kur(root.querySelector('.start-cta-band')!);
    trase = [
      [sakums.x, sakums.y],
      [r.width - mala, sakums.y + 170],
      // gar sadaļu lido pa malu, uz otru pusi pāriet tikai starp sadaļām
      ...[...root.querySelectorAll('.start-section')].flatMap((el, i): Punkts[] => {
        const x = i % 2 ? r.width - mala : mala;
        const { augsa, apaksa } = kur(el);
        const atkape = Math.min(60, (apaksa - augsa) / 2);
        return [[x, augsa + atkape], [x, apaksa - atkape]];
      }),
      [beigas.labi - 50, beigas.augsa - kugis.offsetHeight / 2],
    ];
    planetuY = planetas.map((a) => kur(a).y);
    cels.setAttribute('points', linija(trase.at(-1)![1]));
    kustet();
  };
  const izmers = new ResizeObserver(merit);
  izmers.observe(root);
  addEventListener('scroll', kustet, { passive: true });
  return () => {
    cancelAnimationFrame(raf);
    izmers.disconnect();
    removeEventListener('scroll', kustet);
  };
}
