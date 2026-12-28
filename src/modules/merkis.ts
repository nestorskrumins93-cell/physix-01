// Boss tematam 11.2: ar slīpu sviedienu trāpi bosam uz Zemes, Mēness un Marsa
import { icon } from '../core/icons';
import { createRng, fmt, store } from '../core/store';
import type { CleanupFn } from '../types';
import { finiss, kronet, kronis, mazKustibas, planeta, skan, skanasPoga } from './spele';

const ID = '11.2';
const SAVIENI = 3;
const PIELAIDE = 2; // m

interface Pasaule {
  uz: string;
  g: number;
  debess: [string, string];
  kalni: string;
  zeme: string;
  L: [number, number];
  a?: number;
  v?: number;
  siena?: boolean;
  bega: string;
}
const PASAULES: Pasaule[] = [
  { uz: 'uz Zemes', g: 9.8, debess: ['#14205c', '#f08a5d'], kalni: '#3a2a63', zeme: '#1f5a46', L: [28, 58], a: 45, bega: 'Boss aizbēga uz Mēnesi.' },
  { uz: 'uz Mēness', g: 1.6, debess: ['#02030c', '#1a2040'], kalni: '#4b5168', zeme: '#8d93a8', L: [35, 57], v: 10, bega: 'Boss aizbēga uz Marsu.' },
  { uz: 'uz Marsa', g: 3.7, debess: ['#3b1022', '#e79a62'], kalni: '#7d2f27', zeme: '#b4502f', L: [45, 62], siena: true, bega: '' },
];

/** Lidojums no zemes: kur nokrīt vai atsitas pret sienu (hs metrus augsta, attālumā L/2). */
function savienis(v: number, gradi: number, g: number, L: number, hs = 0): { x: number; T: number; siena: boolean } {
  const a = (gradi * Math.PI) / 180;
  const vx = v * Math.cos(a),
    vy = v * Math.sin(a),
    T = (2 * vy) / g,
    ts = L / 2 / vx;
  const siena = ts < T && vy * ts - (g * ts * ts) / 2 < hs;
  return siena ? { x: L / 2, T: ts, siena } : { x: vx * T, T, siena };
}
// pārbaudes: L = v₀²·sin 2α / g; zems metiens atsitas sienā, stāvs – pārlido
console.assert(Math.abs(savienis(20, 45, 9.8, 40).x - 40.8) < 0.1);
console.assert(savienis(20, 30, 3.7, 50, 18).siena && !savienis(15.3, 64, 3.7, 50, 18).siena);

export function mountMerkis(root: HTMLElement): CleanupFn {
  root.innerHTML =
    `<section class="spele merkis"><div class="hud"><a class="icon-btn" href="/kurss/${ID}" aria-label="Atpakaļ uz karti">${icon('close', 18)}</a>` +
    `<div class="bar bosa" role="img"><i></i></div><span class="savieni" role="img"></span>${skanasPoga('icon-btn')}</div>` +
    '<h1>Boss: trāpi mērķī</h1><p class="uzd"></p><canvas role="img" aria-label="Lielgabals un boss"></canvas>' +
    '<div class="vadiba"><label>Leņķis α <b></b><input type="range" id="m-a" min="5" max="85" step="1"></label>' +
    '<label>Ātrums v₀ <b></b><input type="range" id="m-v" min="5" max="30" step="0.5"></label>' +
    '<button type="button" class="btn primary" id="saut">Šaut</button></div><p class="zina" aria-live="polite"></p>' +
    '<details><summary>Padoms</summary><p>Lidojuma tālums L = v₀² · sin 2α / g. Trajektorijas vidū augstums ir L · tg α / 4.</p></details></section>';
  const $ = <T extends HTMLElement>(q: string) => root.querySelector<T>(q)!;
  const cv = $<HTMLCanvasElement>('canvas'),
    ctx = cv.getContext('2d')!,
    ia = $<HTMLInputElement>('#m-a'),
    iv = $<HTMLInputElement>('#m-v'),
    poga = $<HTMLButtonElement>('#saut'),
    zina = $('.zina');
  const boss = new Image();
  boss.src = `data:image/svg+xml,${encodeURIComponent(planeta(ID, 240, 'dusmigs'))}`;

  let nr = 0,
    L = 0,
    hs = 0,
    atlikusi = SAVIENI,
    zvSumma = 0,
    raf = 0,
    W = 600,
    H = 320,
    talak: (() => void) | null = null;
  let celi: [number, number][][] = []; // trajektorijas metros
  let lode: [number, number] | null = null;
  let bosaT = 0; // 0 – vietā, 1 – aizlidojis
  let dalas: { x: number; y: number; vx: number; vy: number; c: string }[] = [];
  let dzivs = 0; // daļiņu atlikušais laiks

  const P = () => PASAULES[nr];
  const grunts = () => H - 44;
  const X = (m: number) => 34 + (m * (W - 60)) / 75;
  const Y = (m: number) => grunts() - (m * (W - 60)) / 75;

  function zimet(): void {
    const p = P(),
      z = grunts(),
      a = (+ia.value * Math.PI) / 180;
    ctx.save();
    if (dzivs > 0.5 && !mazKustibas()) ctx.translate(Math.random() * 8 - 4, Math.random() * 8 - 4);
    const gr = ctx.createLinearGradient(0, 0, 0, z);
    gr.addColorStop(0, p.debess[0]);
    gr.addColorStop(1, p.debess[1]);
    ctx.fillStyle = gr;
    ctx.fillRect(-9, -9, W + 18, H + 18);
    const r = createRng(nr + 5);
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 90; i++) {
      ctx.globalAlpha = r() * (nr === 1 ? 0.9 : 0.4);
      ctx.fillRect(r() * W, r() * z * 0.8, 1.6, 1.6);
    }
    ctx.globalAlpha = 1;
    // debess ķermenis: Saule virs Zemes un Marsa, Zeme virs Mēness
    ctx.beginPath();
    ctx.arc(W * 0.78, H * 0.2, nr === 1 ? 26 : 16, 0, 7);
    ctx.fillStyle = nr === 1 ? '#4a9df0' : '#fff0c2';
    ctx.fill();
    // divas kalnu kārtas
    for (const [k, alfa] of [[0.34, 0.45], [0.2, 0.9]]) {
      ctx.globalAlpha = alfa;
      ctx.fillStyle = p.kalni;
      ctx.beginPath();
      ctx.moveTo(-9, z);
      for (let x = -9; x <= W + 9; x += 6)
        ctx.lineTo(x, z - H * k * (0.55 + 0.25 * Math.sin(x / 71 + k * 40 + nr) + 0.2 * Math.sin(x / 29 + k * 90)));
      ctx.lineTo(W + 9, z);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = p.zeme;
    ctx.fillRect(-9, z, W + 18, H - z + 9);
    ctx.font = '600 12px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0a0618';
    for (let m = 0; m <= 70; m += 10) {
      ctx.fillRect(X(m) - 1, z, 2, 7);
      ctx.fillText(`${m} m`, X(m), z + 23);
    }
    ctx.fillStyle = '#ff3b5c';
    ctx.fillRect(X(L - PIELAIDE), z, X(L + PIELAIDE) - X(L - PIELAIDE), 6);
    if (hs) {
      ctx.fillStyle = '#4a1a18';
      ctx.fillRect(X(L / 2) - 7, Y(hs), 14, z - Y(hs));
      ctx.fillStyle = '#fff';
      ctx.fillText(`${hs} m`, X(L / 2), Y(hs) - 8);
    }
    celi.forEach((c, i) => {
      const jauns = i === celi.length - 1;
      ctx.beginPath();
      c.forEach(([x, y]) => ctx.lineTo(X(x), Y(y)));
      ctx.setLineDash(jauns ? [] : [4, 6]);
      ctx.strokeStyle = jauns ? '#fff' : 'rgba(255,255,255,.45)';
      ctx.lineWidth = jauns ? 2.5 : 1.5;
      ctx.stroke();
    });
    ctx.setLineDash([]);
    // boss; pēc trāpījuma griežoties aizlido
    const d = Math.max(46, W * 0.075);
    ctx.save();
    ctx.translate(X(L) + bosaT * W * 0.3, z - d * 0.36 - bosaT * H * 1.2);
    ctx.rotate(bosaT * 9);
    if (boss.complete) ctx.drawImage(boss, -d / 2, -d / 2, d, d);
    ctx.restore();
    // lielgabals
    ctx.strokeStyle = '#e9ecff';
    ctx.lineCap = 'round';
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(X(0), z - 6);
    ctx.lineTo(X(0) + 34 * Math.cos(a), z - 6 - 34 * Math.sin(a));
    ctx.stroke();
    ctx.fillStyle = '#1f48ff';
    ctx.beginPath();
    ctx.arc(X(0), z - 4, 13, Math.PI, 0);
    ctx.fill();
    if (lode) {
      ctx.fillStyle = '#ffd23e';
      ctx.beginPath();
      ctx.arc(X(lode[0]), Y(lode[1]), 6, 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = Math.max(0, Math.min(1, dzivs));
    for (const q of dalas) {
      ctx.fillStyle = q.c;
      ctx.fillRect(q.x, q.y, 5, 5);
    }
    ctx.restore();
  }

  function merit(): void {
    ia.previousElementSibling!.textContent = `${ia.value}°`;
    iv.previousElementSibling!.textContent = `${fmt(+iv.value)} m/s`;
    zimet();
  }
  function hud(): void {
    const bar = $('.bar.bosa');
    bar.setAttribute('aria-label', `Bosam atlikušas ${3 - nr} no 3 dzīvībām`);
    bar.querySelector('i')!.style.width = `${((3 - nr) / 3) * 100}%`;
    const sv = $('.savieni');
    sv.setAttribute('aria-label', `Atlikuši šāvieni: ${atlikusi}`);
    sv.innerHTML = Array.from({ length: SAVIENI }, (_, i) => `<i class="${i < atlikusi ? 'on' : ''}"></i>`).join('');
  }
  const pazinot = (t: string, k = '') => {
    zina.textContent = t;
    zina.className = `zina ${k}`;
  };

  function sakt(): void {
    const p = P();
    L = Math.round(p.L[0] + Math.random() * (p.L[1] - p.L[0]));
    hs = p.siena ? Math.round(L * 0.35) : 0;
    atlikusi = SAVIENI;
    celi = [];
    lode = talak = null;
    bosaT = dzivs = 0;
    ia.value = String(p.a ?? 30);
    iv.value = String(p.v ?? 12);
    ia.disabled = !!p.a;
    iv.disabled = !!p.v;
    $('.uzd').textContent =
      `Boss ir ${L} m tālu ${p.uz}, kur g = ${fmt(p.g)} m/s². ` +
      (p.a ? `Leņķis ir ${p.a}°. Kāds ātrums vajadzīgs?` : p.v ? `Lode izlido ar ${p.v} m/s. Kāds leņķis vajadzīgs?` : `Pārmet lodi pāri ${hs} m augstai klintij!`);
    poga.textContent = 'Šaut';
    pazinot('Vispirms izrēķini, tad šauj.');
    hud();
    merit();
  }

  function risinajums(): string {
    const p = P();
    if (p.a) return `v₀ = √(L · g / sin 2α) = √(${L} · ${fmt(p.g)}) ≈ ${fmt(+Math.sqrt(L * p.g).toFixed(1))} m/s.`;
    if (p.v) {
      const s = (L * p.g) / p.v ** 2,
        a = Math.round((Math.asin(s) * 90) / Math.PI);
      return `sin 2α = L · g / v₀² ≈ ${fmt(+s.toFixed(2))}, tātad α ≈ ${a}° vai ${90 - a}°.`;
    }
    return `Vidū L · tg α / 4 jābūt lielākam par ${hs} m, piemēram, α = 64°. Tad v₀ = √(L · g / sin 128°) ≈ ${fmt(+Math.sqrt((L * p.g) / Math.sin((128 * Math.PI) / 180)).toFixed(1))} m/s.`;
  }

  function spridziens(x: number, y: number, krasas: string[], n: number): void {
    dzivs = 1;
    dalas = Array.from({ length: n }, (_, i) => {
      const a = -Math.PI * Math.random(),
        v = 60 + Math.random() * 240;
      return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: krasas[i % krasas.length] };
    });
  }

  function piezemejies(x: number, siena: boolean): void {
    const trapits = !siena && Math.abs(x - L) <= PIELAIDE;
    atlikusi--;
    hud();
    poga.disabled = false;
    spridziens(X(x), siena ? Y(hs * 0.6) : grunts(), trapits ? ['#ffd23e', '#ff3b5c', '#fff', '#46b45c'] : [P().zeme, P().kalni], trapits ? 60 : 18);
    if (trapits) {
      skan('trapits');
      zvSumma += atlikusi + 1;
      pazinot(`Trāpīts! ${P().bega}`, 'ok');
      poga.textContent = nr < 2 ? 'Sekot bosam' : 'Paņemt kroni';
      talak = nr < 2 ? () => (nr++, sakt()) : uzvara;
    } else {
      skan('nepareizi');
      lode = null;
      const kas = siena ? 'Lode ietriecās klintī.' : `${x < L ? 'Par tuvu' : 'Par tālu'}: ${fmt(+x.toFixed(1))} m, vajag ${L} m.`;
      if (atlikusi) pazinot(`${kas} Atlikuši šāvieni: ${atlikusi}.`, 'no');
      else {
        pazinot(`${kas} Risinājums: ${risinajums()}`, 'no');
        poga.textContent = 'Mēģināt ar citiem skaitļiem';
        talak = sakt;
      }
    }
    // sprādziens un bosa aizlidošana
    let pirms = performance.now();
    const kadrs = (t: number) => {
      const dt = Math.min(0.05, Math.max(0, (t - pirms) / 1000));
      pirms = t;
      dzivs -= dt * 1.1;
      dalas.forEach((q) => ((q.x += q.vx * dt), (q.y += q.vy * dt), (q.vy += 380 * dt)));
      if (trapits) bosaT = Math.min(1, bosaT + dt * 1.1);
      zimet();
      if (dzivs > 0) raf = requestAnimationFrame(kadrs);
    };
    if (mazKustibas()) {
      dzivs = 0;
      bosaT = +trapits;
      zimet();
    } else raf = requestAnimationFrame(kadrs);
  }

  function uzvara(): void {
    const s = store.get(),
      key = `${ID}/boss`,
      bija = kronis(ID),
      zv = Math.round(zvSumma / 3);
    s.zvaigznes[key] = Math.max(s.zvaigznes[key] ?? 0, zv);
    finiss(root, { id: ID, virsraksts: 'Boss uzvarēts!', teksts: 'Temata kronis ir tavs.', zv, xp: kronet(bija) });
  }

  poga.onclick = () => {
    cancelAnimationFrame(raf); // arī sprādzienu, citādi boss nākamajā kārtā karājas gaisā
    if (talak) return talak();
    dzivs = 0;
    poga.disabled = true;
    pazinot('');
    skan('suviens');
    const v = +iv.value,
      a = (+ia.value * Math.PI) / 180,
      { x, T, siena } = savienis(v, +ia.value, P().g, L, hs),
      atrums = Math.max(1, T / 2.2), // garus lidojumus (Mēness) rāda paātrināti
      sakums = performance.now(),
      cels: [number, number][] = [];
    celi.push(cels);
    const kadrs = (tagad: number) => {
      const t = mazKustibas() ? T : Math.min(T, Math.max(0, ((tagad - sakums) / 1000) * atrums));
      cels.length = 0;
      for (let i = 0; i <= 60; i++) {
        const u = (t * i) / 60;
        cels.push([v * Math.cos(a) * u, v * Math.sin(a) * u - (P().g * u * u) / 2]);
      }
      lode = cels[60];
      zimet();
      if (t < T) raf = requestAnimationFrame(kadrs);
      else piezemejies(x, siena);
    };
    raf = requestAnimationFrame(kadrs);
  };
  ia.oninput = iv.oninput = merit;
  boss.onload = zimet;

  const ro = new ResizeObserver(() => {
    W = cv.clientWidth;
    H = Math.max(300, Math.min(460, W * 0.48));
    const d = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * d;
    cv.height = H * d;
    cv.style.height = `${H}px`;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    zimet();
  });
  sakt();
  ro.observe(cv);
  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
  };
}
