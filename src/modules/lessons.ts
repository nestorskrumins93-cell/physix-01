import { icon } from '../core/icons';
import { $, esc, refreshSide, store } from '../core/store';
import { standardTopics } from '../lessons/catalogLessons';
import { lesson1Topic } from '../lessons/lesson1';
import { lesson2Topic } from '../lessons/lesson2';
import { isStepLocked, renderPaywallGate } from './paywall';
import type { CleanupFn, SchoolClass, TopicDef } from '../types';

export const CLASS_SECTIONS: { id: SchoolClass; slug: string; desc: string }[] = [
  {
    id: '8. klase',
    slug: '8',
    desc: 'Fizikas pamati, mērījumi, siltuma parādības, elektriskās ķēdes un optika.',
  },
  {
    id: '9. klase',
    slug: '9',
    desc: 'Mehānika: kustība, paātrinājums, Ņūtona likumi, darbs, enerģija un jauda.',
  },
  {
    id: '10.–12. klase',
    slug: '10-12',
    desc: 'Ideāla gāze, svārstības, mehāniskie viļņi, skaņa un elektromagnētisms.',
  },
];

export function classSlug(klase: SchoolClass): string {
  return CLASS_SECTIONS.find((c) => c.id === klase)?.slug || '';
}

export const topics: TopicDef[] = [lesson1Topic, lesson2Topic, ...standardTopics].sort((a, b) => a.no - b.no);

export const comingSoon: { title: string; klase: SchoolClass }[] = [
  { title: 'Atomu un kodolfizika', klase: '10.–12. klase' },
];

export function topicProgress(t: TopicDef): number {
  const seen = store.get().lessonSeen[t.id] || {};
  return Object.keys(seen).filter((k) => seen[Number(k)]).length / t.steps.length;
}

export function renderLessonView(root: HTMLElement, rest: string[]): CleanupFn | void {
  const t = topics.find((x) => x.id === rest[0]);
  const s = store.get();
  if (!t) {
    root.innerHTML = '<p>Tēma nav atrasta. <a href="#/temas">Atpakaļ uz tēmām</a></p>';
    return;
  }

  let i = rest[1] !== undefined ? parseInt(rest[1], 10) : s.lastTopic === t.id ? s.lastStep : 0;
  i = Math.min(Math.max(isNaN(i) ? 0 : i, 0), t.steps.length - 1);
  let clean: CleanupFn | null = null;

  function show(): void {
    if (clean) {
      clean();
      clean = null;
    }
    const locked = isStepLocked(t!, i);
    if (!locked) {
      s.lessonSeen[t!.id] = s.lessonSeen[t!.id] || {};
      s.lessonSeen[t!.id][i] = true;
      s.lastTopic = t!.id;
      s.lastStep = i;
      store.save();
      store.checkAch();
    }
    store.visit({ route: `tema/${t!.id}/${i}`, title: `${t!.title} · ${t!.steps[i].title}` });
    history.replaceState(null, '', `#/tema/${t!.id}/${i}`);
    refreshSide();

    root.innerHTML =
      `<div class="crumbs"><a href="#/temas">Mācību tēmas</a> › <a href="#/temas/${classSlug(t!.klase)}">${esc(t!.klase)}</a> › ${esc(t!.title)}</div>` +
      `<h1>${t!.no}. ${esc(t!.title)}</h1>` +
      `<div class="meta-line"><span>${esc(t!.klase)}</span><i class="sep" aria-hidden="true"></i><span>${esc(t!.grade)}</span></div>` +
      `<div class="bar"><i style="width:${Math.round(topicProgress(t!) * 100)}%"></i></div>` +
      `<div class="steps">${t!.steps
        .map((x, k) => {
          const stepLocked = isStepLocked(t!, k);
          const cls = k === i ? 'cur' : stepLocked ? 'locked' : s.lessonSeen[t!.id]?.[k] ? 'seen' : '';
          return `<button title="${esc(x.title)}${stepLocked ? ' (Pro)' : ''}" data-k="${k}" class="${cls}">${
            stepLocked ? icon('lock', 13) : k + 1
          }</button>`;
        })
        .join('')}</div>` +
      '<div class="card lesson-body" id="lb"></div>' +
      `<div class="lesson-nav"><button class="btn" id="pv"${i === 0 ? ' disabled' : ''}>Atpakaļ</button>` +
      `<span class="muted">${i + 1} / ${t!.steps.length}<i class="sep" aria-hidden="true"></i>${esc(t!.steps[i].title)}</span>` +
      `<button class="btn primary" id="nx"${i === t!.steps.length - 1 ? ' disabled' : ''}>Tālāk</button></div>`;

    const lb = $<HTMLElement>('#lb', root)!;
    if (locked) {
      const freeCount = t!.freeSteps?.length || 0;
      const sampleText =
        freeCount === 1
          ? `Tēmas „${t!.title}” 1. solis ir pieejams bez maksas kā paraugs.`
          : `Tēmas „${t!.title}” pirmie ${freeCount} soļi ir pieejami bez maksas kā paraugs.`;
      lb.innerHTML = renderPaywallGate({
        title: `${i + 1}. solis: ${t!.steps[i].title}`,
        subtitle: `${sampleText} Pārējos soļus, uzdevumus un pašpārbaudi atbloķē Physix Pro abonements.`,
      });
    } else {
      const c = t!.steps[i].render(lb);
      if (typeof c === 'function') clean = c;
    }

    $<HTMLElement>('.steps', root)!.onclick = (e) => {
      const b = (e.target as Element).closest<HTMLElement>('[data-k]');
      if (b && b.dataset.k !== undefined) {
        i = Number(b.dataset.k);
        show();
        window.scrollTo(0, 0);
      }
    };
    $<HTMLButtonElement>('#pv', root)!.onclick = () => {
      i--;
      show();
      window.scrollTo(0, 0);
    };
    $<HTMLButtonElement>('#nx', root)!.onclick = () => {
      i++;
      show();
      window.scrollTo(0, 0);
    };
  }

  show();
  return () => {
    if (clean) clean();
  };
}
