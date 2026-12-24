import { icon } from '../core/icons';
import { $, $$, esc, fmt, shuffle, store, toast } from '../core/store';
import { tasks } from '../modules/tests';
import type { MCQuestion, NumQuestion, Question } from '../types';

/** Pareizā atbilde vienmēr ir pirmā – variantus sajauc, kad tos rāda. */
export const mc = (q: string, options: string[], explain: string): MCQuestion => ({ type: 'mc', q, options, explain });

/** Saglabā testa rezultātu. */
export const ierakstit = (nosaukums: string, rez: QuizResultItem[]) =>
  store.addResult(nosaukums, rez.filter((r) => r.ok).length, rez.length);

interface QuizResultItem {
  q: Question;
  ok: boolean;
  given: string;
  skipped?: boolean;
}

interface ShuffledMC {
  type: 'mc';
  q: string;
  opts: { t: string; ok: boolean }[];
  explain: string;
  raw: Question;
}

type PreparedQ = ShuffledMC | (NumQuestion & { raw: Question });

export const quiz = {
  mount(
    root: HTMLElement,
    questions: Question[],
    opts: { seconds?: number; onFinish?: (res: QuizResultItem[]) => void } = {}
  ): { destroy: () => void } {
    const qs: PreparedQ[] = questions.map((q) =>
      q.type === 'mc'
        ? {
            type: 'mc',
            q: q.q,
            opts: shuffle(q.options.map((t, k) => ({ t, ok: k === 0 }))),
            explain: q.explain,
            raw: q,
          }
        : Object.assign({}, q, { raw: q })
    );

    let i = 0;
    const res: QuizResultItem[] = [];
    let answered = false;
    let left = opts.seconds || 0;
    let timer: ReturnType<typeof setInterval> | null = null;
    let finished = false;

    function fin(): void {
      if (finished) return;
      finished = true;
      if (timer) clearInterval(timer);
      while (res.length < qs.length) {
        res.push({ q: qs[res.length].raw, ok: false, given: '—', skipped: true });
      }
      opts.onFinish?.(res);
    }

    function tick(): void {
      left--;
      const el = $<HTMLElement>('.timer', root);
      if (el) el.innerHTML = `${icon('timer', 14)} ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
      if (left <= 0) {
        toast('Laiks beidzies!');
        fin();
      }
    }

    function answer(ok: boolean, given: string, hint = ''): void {
      if (answered) return;
      answered = true;
      const q = qs[i];
      res.push({ q: q.raw, ok, given });
      const fb = $<HTMLElement>('.fb', root)!;
      const right = q.type === 'mc'
        ? q.opts.find((o) => o.ok)!.t
        : `${fmt(q.answer)} ${q.unit || ''}`;
      fb.innerHTML =
        `<div class="box">${ok ? '<span class="ok">✓ Pareizi!</span> ' : `<span class="no">× Nepareizi.</span> Pareizā atbilde: <b>${esc(right)}</b>. `}` +
        `${esc(q.explain || '')}${hint ? `<br><span class="muted">Padoms: ${esc(hint)}</span>` : ''}</div>`;
      const actions = $<HTMLElement>('.actions', root)!;
      actions.innerHTML = `<button class="btn primary" id="nx">${i + 1 < qs.length ? 'Tālāk' : 'Pabeigt'}</button>`;
      const nx = $<HTMLButtonElement>('#nx', root)!;
      nx.onclick = () => {
        i++;
        answered = false;
        if (i < qs.length) render();
        else fin();
      };
      nx.focus();
    }

    function render(): void {
      const q = qs[i];
      root.innerHTML =
        `<div class="quiz"><div class="quiz-top"><span>Jautājums ${i + 1} / ${qs.length}</span><span class="timer"></span></div>` +
        `<div class="bar"><i style="width:${(i / qs.length) * 100}%"></i></div>` +
        `<h3 style="margin-top:14px">${esc(q.q)}</h3><div class="opts"></div><div class="fb"></div><div class="actions"></div></div>`;
      const box = $<HTMLElement>('.opts', root)!;
      if (opts.seconds) {
        const el = $<HTMLElement>('.timer', root)!;
        el.innerHTML = `${icon('timer', 14)} ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
      }
      if (q.type === 'mc') {
        q.opts.forEach((o, idx) => {
          const b = document.createElement('button');
          b.className = 'opt';
          b.dataset.idx = String(idx);
          b.textContent = o.t;
          b.onclick = () => {
            $$<HTMLButtonElement>('.opt', box).forEach((x) => {
              x.disabled = true;
              const optIdx = Number(x.dataset.idx);
              if (q.opts[optIdx]?.ok) x.classList.add('right');
            });
            if (!o.ok) b.classList.add('wrong');
            answer(o.ok, o.t);
          };
          box.appendChild(b);
        });
      } else {
        box.innerHTML =
          '<div class="row" style="flex-wrap:nowrap"><input type="text" inputmode="decimal" id="ni" placeholder="Ieraksti skaitli" autocomplete="off"><button class="btn primary" id="nb">Atbildēt</button></div>';
        const inp = $<HTMLInputElement>('#ni', box)!;
        const btn = $<HTMLButtonElement>('#nb', box)!;
        const go = () => {
          if (answered) return;
          const r = tasks.check(q, inp.value);
          if (r.bad) {
            toast('Ieraksti tikai skaitli (piem., 12,5)');
            return;
          }
          inp.disabled = true;
          btn.disabled = true;
          answer(r.ok, inp.value, r.ok ? '' : tasks.hint(q, r.x));
        };
        btn.onclick = go;
        inp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') go();
        });
        inp.focus();
      }
    }

    if (opts.seconds) timer = setInterval(tick, 1000);
    render();
    return {
      destroy() {
        if (timer) clearInterval(timer);
        finished = true;
      },
    };
  },
};
