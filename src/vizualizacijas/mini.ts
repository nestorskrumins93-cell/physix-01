import { esc, getPalette } from '../core/store';
import type { CleanupFn, SimDef } from '../types';

// Kompakta vizualizācija nodarbības solim: zīmējums, daži regulatori un rezultāti vienā rindā.

const H = 250;

export function mountMini(sim: SimDef<any>, box: HTMLElement, sakums: Record<string, any> = {}): CleanupFn {
  // lieli rīki ar savu saskarni (piem., ķēdes konstruktors) atveras tikai pēc pieprasījuma
  if (sim.customMount) {
    let tirit: CleanupFn | void;
    box.innerHTML = `<button type="button" class="btn sm">Atvērt: ${esc(sim.title)}</button>`;
    box.querySelector('button')!.onclick = () => (tirit = sim.customMount!(box));
    return () => tirit?.();
  }
  const p: Record<string, any> = {};
  sim.params.forEach((q) => (p[q.id] = sakums[q.id] ?? q.value));
  const regulators = sim.params
    .map((q) => {
      if (q.type === 'select')
        return `<label>${esc(q.label)}<select data-v="${q.id}">${q.options
          .map((o) => `<option value="${esc(o[0])}"${o[0] === p[q.id] ? ' selected' : ''}>${esc(o[1])}</option>`)
          .join('')}</select></label>`;
      // slīdni tikai pārskatāmam diapazonam, citādi skaitļa lauks
      const tips = (q.max - q.min) / q.step <= 2000 ? 'range' : 'number';
      return `<label>${esc(q.label)} <b data-r="${q.id}"></b><input type="${tips}" data-v="${q.id}" min="${q.min}" max="${q.max}" step="${q.step}" value="${p[q.id]}"></label>`;
    })
    .join('');
  // pēc noklusējuma redzams tikai zīmējums un galvenais rezultāts; regulatori – aiz pogas
  box.innerHTML =
    `<canvas class="sim"></canvas><div class="viz-galv"></div>` +
    `<details class="viz-iest"><summary>Mainīt lielumus</summary><div class="viz-ctrl">${regulators}</div><div class="viz-read"></div></details>`;
  const cv = box.querySelector('canvas')!;
  const ctx = cv.getContext('2d')!;
  const read = box.querySelector<HTMLElement>('.viz-read')!;
  const galv = box.querySelector<HTMLElement>('.viz-galv')!;
  let st = sim.reset(p);
  let W = 600,
    raf = 0,
    last = performance.now();

  const zimet = () => {
    ctx.clearRect(0, 0, W, H);
    sim.draw(ctx, W, H, p, st, getPalette());
    const r = sim.read(p, st).map(([k, v]) => `<span>${esc(k)}: <b>${esc(v)}</b></span>`);
    galv.innerHTML = r.slice(0, 2).join('');
    read.innerHTML = r.slice(2).join('');
    sim.params.forEach((q) => {
      const r = box.querySelector(`[data-r="${q.id}"]`);
      if (r && q.type !== 'select') r.textContent = `${String(p[q.id]).replace('.', ',')}${q.unit ? ' ' + q.unit : ''}`;
    });
  };
  const cikls = (t: number) => {
    sim.step(st, p, Math.min(0.05, Math.max(0, (t - last) / 1000))); // kadra laiks var būt agrāks par performance.now()
    last = t;
    zimet();
    raf = sim.isStatic || sim.isIdle?.(st, p) ? 0 : requestAnimationFrame(cikls);
  };
  const sakt = () => {
    cancelAnimationFrame(raf);
    st = sim.reset(p);
    last = performance.now();
    zimet();
    if (!sim.isStatic) raf = requestAnimationFrame(cikls);
  };
  const fit = () => {
    W = cv.parentElement?.clientWidth || 600;
    const d = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * d);
    cv.height = Math.round(H * d);
    cv.style.height = `${H}px`;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    zimet();
  };
  box.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-v]').forEach((el) => {
    el.addEventListener('input', () => {
      const q = sim.params.find((x) => x.id === el.dataset.v)!;
      const v = q.type === 'select' ? el.value : Number(el.value);
      if (q.type !== 'select' && !Number.isFinite(v)) return;
      p[q.id] = v;
      sakt();
    });
  });
  const ro = new ResizeObserver(fit);
  ro.observe(box);
  fit();
  sakt();
  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
  };
}

/** Kā mountMini, bet simulāciju vispirms ielādē; ja solis aizvērts pirms ielādes – neko nepievieno. */
export function mountMiniVelak(ielade: () => Promise<SimDef<any>>, box: HTMLElement, sakums: Record<string, any> = {}): CleanupFn {
  let tirit: CleanupFn | null = null,
    atcelts = false;
  void ielade().then((sim) => {
    if (!atcelts) tirit = mountMini(sim, box, sakums);
  });
  return () => {
    atcelts = true;
    tirit?.();
  };
}
