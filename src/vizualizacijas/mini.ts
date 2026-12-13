import { esc, getPalette } from '../core/store';
import type { CleanupFn, SimDef } from '../types';

// Kompakta vizualizācija nodarbības solim: zīmējums, daži regulatori un rezultāti vienā rindā.

const H = 250;

export function mountMini(sim: SimDef<any>, box: HTMLElement, sakums: Record<string, any> = {}): CleanupFn {
  if (sim.customMount) return sim.customMount(box); // piem., ķēdes konstruktors zīmē savu saskarni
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
  box.innerHTML = `<canvas class="sim"></canvas><div class="viz-ctrl">${regulators}</div><div class="viz-read"></div>`;
  const cv = box.querySelector('canvas')!;
  const ctx = cv.getContext('2d')!;
  const read = box.querySelector<HTMLElement>('.viz-read')!;
  let st = sim.reset(p);
  let W = 600,
    raf = 0,
    last = performance.now();

  const zimet = () => {
    ctx.clearRect(0, 0, W, H);
    sim.draw(ctx, W, H, p, st, getPalette());
    read.innerHTML = sim
      .read(p, st)
      .map(([k, v]) => `<span>${esc(k)}: <b>${esc(v)}</b></span>`)
      .join('');
    sim.params.forEach((q) => {
      const r = box.querySelector(`[data-r="${q.id}"]`);
      if (r && q.type !== 'select') r.textContent = `${String(p[q.id]).replace('.', ',')}${q.unit ? ' ' + q.unit : ''}`;
    });
  };
  const cikls = (t: number) => {
    sim.step(st, p, Math.min(0.05, (t - last) / 1000));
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
