import {
  $,
  $$,
  esc,
  invalidatePalette,
  refreshSide,
  setAchievementsProvider,
  setRefreshSideHook,
  store,
  toast,
} from '../core/store';
import { createAchievements } from '../data/questions';
import { initAccountSyncBackground, renderAccountView, setRerouteHook } from './account';
import { renderCalcView } from './calc';
import { comingSoon, renderLessonView, topicProgress, topics } from './lessons';
import { isPro, renderPricingView } from './paywall';
import { renderSimsView, sims } from './sims';
import { renderTestsView, tasks } from './tests';
import { renderTutorView } from './tutor';
import type { CleanupFn, ViewFn } from '../types';

const achievements = createAchievements(() => sims.length);
setAchievementsProvider(achievements);

function overallProgress(): number {
  const s = store.get();
  const lp = topics.reduce((a, t) => a + topicProgress(t), 0) / topics.length;
  return Math.round((lp * 0.7 + (s.bestTest / 100) * 0.3) * 100);
}

function updateThemeButtons(): void {
  const isLight = store.get().theme === 'light';
  const icon = isLight ? '☀️' : '🌙';
  const b1 = $('#theme-btn');
  const b2 = $('#theme-btn-top');
  if (b1) b1.textContent = icon;
  if (b2) b2.textContent = icon;
}

function applyTheme(theme: 'dark' | 'light'): void {
  const s = store.get();
  s.theme = theme;
  document.documentElement.dataset.theme = theme;
  invalidatePalette();
  updateThemeButtons();
  store.save();
  window.dispatchEvent(new CustomEvent('fz:theme', { detail: theme }));
}

function renderSidebarCard(): void {
  const s = store.get();
  const lvl = store.level();
  const p = s.xp % 100;
  const pro = isPro();
  const mini = $('#xp-mini');
  if (mini) mini.textContent = `Lv ${lvl} · ${s.xp} XP`;
  const sc = $('#side-card');
  if (sc) {
    sc.innerHTML =
      `<div class="row between" style="flex-wrap:nowrap"><b>Līmenis ${lvl}</b><span class="tag ${pro ? 'good' : ''}">${pro ? '💎 Pro' : 'Bezmaksas'}</span></div>` +
      `<div class="muted" style="font-size:.82rem;margin-top:2px">${s.xp} XP</div>` +
      `<div class="bar" style="margin:8px 0"><i style="width:${p}%"></i></div>` +
      `<div class="row between" style="flex-wrap:nowrap"><span>🔥 Sērija: <b>${s.streak}</b> d.</span>${
        pro ? '' : '<a href="#/abonements" style="font-size:.82rem">Atvērt Pro →</a>'
      }</div>`;
  }
}

/* ---------- Sākums ---------- */
function renderDashboardView(root: HTMLElement): void {
  const s = store.get();
  const h = new Date().getHours();
  const hello = h < 5 ? 'Labu nakti' : h < 12 ? 'Labrīt' : h < 18 ? 'Labdien' : 'Labvakar';
  const prog = overallProgress();
  const cont = s.lastTopic ? `#/tema/${s.lastTopic}/${s.lastStep}` : '#/tema/ko-maca-fizika/0';
  const done = s.completed.length;
  const today = store.dayKey();
  const task = tasks.daily();

  const days: [string, number][] = [];
  for (let k = 6; k >= 0; k--) {
    const d = new Date();
    d.setDate(d.getDate() - k);
    days.push([['Sv', 'P', 'O', 'T', 'C', 'Pk', 'S'][d.getDay()], s.xpLog[store.dayKey(d)] || 0]);
  }
  const mx = Math.max(20, ...days.map((d) => d[1]));
  const chart =
    '<svg viewBox="0 0 420 170" style="width:100%">' +
    days
      .map((d, i) => {
        const hh = Math.round((d[1] / mx) * 110);
        const x = 15 + i * 58;
        return (
          `<rect x="${x}" y="${130 - hh}" width="38" height="${hh}" rx="8" fill="url(#gr)"/>` +
          `<text x="${x + 19}" y="152" text-anchor="middle" font-size="13" fill="currentColor" opacity=".7">${d[0]}</text>` +
          `<text x="${x + 19}" y="${124 - hh}" text-anchor="middle" font-size="12" fill="currentColor">${d[1] || ''}</text>`
        );
      })
      .join('') +
    '<defs><linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f48ff"/><stop offset="1" stop-color="#8f1eae"/></linearGradient></defs></svg>';

  root.innerHTML =
    '<div class="hero"><img class="atom" src="/logo.svg" alt="">' +
    `<h1>${hello}, ${esc(s.name || 'skolēn')}! 👋</h1><p class='muted'>Šodien ir lieliska diena, lai uzzinātu kaut ko jaunu par fiziku.</p>` +
    `<div class="row"><a class="btn primary" href="${cont}">▶ Turpināt mācīties</a><a class="btn" href="#/simulacijas">🧪 Simulācijas</a><a class="btn" href="#/kalkulators">🧮 Kalkulators</a>` +
    (s.name ? '' : '<input type="text" id="nm" placeholder="Kā tevi sauc?" style="max-width:200px">') +
    '</div></div>' +
    `<div class="grid cols-4 mt"><div class="card row" style="flex-wrap:nowrap"><div class="ring" style="--p:${prog}"><b>${prog}%</b></div><div class="stat"><span class="l">Kopējais progress</span></div></div>` +
    `<div class="card stat"><span class="n">${done} / ${topics.length}</span><span class="l">Apgūtās tēmas</span></div>` +
    `<div class="card stat"><span class="n">${s.solved}</span><span class="l">Atrisinātie uzdevumi</span></div>` +
    `<div class="card stat"><span class="n">Lv ${store.level()}</span><span class="l">${s.xp} XP · 🔥 ${s.streak} d. sērija</span></div></div>` +
    `<div class="grid cols-2 mt"><div class="card"><h2>📈 XP pēdējās 7 dienās</h2>${chart}</div><div class="card glow" id="daily"></div></div>` +
    `<div class="grid cols-2 mt"><div class="card"><h2>🕘 Pēdējās apmeklētās</h2>${
      s.visited.length
        ? s.visited.map((v) => `<p style="margin:.3em 0"><a href="#/${esc(v.route)}">${esc(v.title)}</a></p>`).join('')
        : '<p class="muted">Vēl nekas nav apmeklēts — sāc ar pirmo tēmu!</p>'
    }</div>` +
    `<div class="card"><h2>🏆 Sasniegumi</h2><div class="chips">${
      achievements
        .filter((a) => s.ach.includes(a.id))
        .map((a) => `<span class="tag good">${a.icon} ${esc(a.title)}</span>`)
        .join('') + (s.ach.length ? '' : '<span class="muted">Vēl nav — atver pirmo nodarbību!</span>')
    }</div><p class="mt"><a href="#/sasniegumi">Skatīt visus →</a></p></div></div>`;

  const nm = $<HTMLInputElement>('#nm', root);
  if (nm) {
    nm.addEventListener('change', () => {
      s.name = nm.value.trim();
      store.save();
      renderDashboardView(root);
    });
  }

  const dc = $<HTMLElement>('#daily', root)!;
  function drawDaily(): void {
    dc.innerHTML =
      '<h2>🎯 Dienas uzdevums</h2>' +
      (s.daily[today]
        ? `<p class="ok">✅ Šodien atrisināts! Atgriezies rīt.</p><p class="muted">${esc(task.explain)}</p>`
        : `<p>${esc(task.q)}</p><div class="row" style="flex-wrap:nowrap"><input type="text" id="da" inputmode="decimal" placeholder="Atbilde"><button class="btn primary" id="db">Pārbaudīt</button></div><div id="dm" class="mt"></div>`);
    const b = $<HTMLButtonElement>('#db', dc);
    if (!b) return;
    const go = () => {
      const r = tasks.check(task, $<HTMLInputElement>('#da', dc)!.value);
      if (r.bad) {
        $<HTMLElement>('#dm', dc)!.innerHTML = '<span class="muted">Ieraksti skaitli.</span>';
        return;
      }
      if (r.ok) {
        s.daily[today] = true;
        s.solved++;
        store.addXP(20, 'dienas uzdevums');
        drawDaily();
      } else {
        $<HTMLElement>('#dm', dc)!.innerHTML = `<span class="no">Nav gluži.</span> <span class="muted">${esc(tasks.hint(task, r.x))}</span>`;
      }
    };
    b.onclick = go;
    $<HTMLInputElement>('#da', dc)!.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') go();
    });
  }
  drawDaily();
}

/* ---------- Tēmas ---------- */
function renderTopicsView(root: HTMLElement): void {
  const s = store.get();
  store.visit({ route: 'temas', title: 'Mācību tēmas' });
  root.innerHTML =
    '<div class="page-head"><h1>📚 Mācību tēmas</h1><p>Katrai tēmai ir teorija, formulas, piemēri, interaktīvi uzdevumi un pašpārbaude.</p></div>' +
    `<div class="grid auto">${topics
      .map((t) => {
        const p = Math.round(topicProgress(t) * 100);
        const accessTag = !t.freeSteps || isPro()
          ? '<span class="tag good">Pilna piekļuve</span>'
          : `<span class="tag pro">🔒 ${t.freeSteps.length} soļi bez maksas · Pro</span>`;
        return (
          `<a class="card link glow" href="#/tema/${t.id}"><div class="icon-lg">${t.icon}</div>` +
          `<div class="row"><span class="tag">${esc(t.grade)}</span>${accessTag}</div><h2>${t.no}. ${esc(t.title)}</h2>` +
          `<p class="muted">${esc(t.desc)}</p><div class="bar"><i style="width:${p}%"></i></div>` +
          `<small class="muted">${p}% apgūts${s.completed.includes(t.id) ? ' · ✔ pabeigta' : ''}</small></a>`
        );
      })
      .join('')}</div>` +
    `<h2 class="mt2">Drīzumā</h2><div class="chips">${comingSoon
      .map((x) => `<span class="chip" style="cursor:default;opacity:.55">🔒 ${esc(x)}</span>`)
      .join('')}</div>`;
}

/* ---------- Sasniegumi ---------- */
function renderAchView(root: HTMLElement): void {
  const s = store.get();
  store.visit({ route: 'sasniegumi', title: 'Sasniegumi' });
  const lvl = store.level();
  root.innerHTML =
    '<div class="page-head"><h1>🏆 Sasniegumi</h1><p>Mācies katru dienu, risini uzdevumus un vāc XP.</p></div>' +
    `<div class="grid cols-4"><div class="card stat"><span class="n">Lv ${lvl}</span><span class="l">Līmenis</span><div class="bar" style="margin-top:8px"><i style="width:${s.xp % 100}%"></i></div></div>` +
    `<div class="card stat"><span class="n">${s.xp}</span><span class="l">Kopā XP</span></div>` +
    `<div class="card stat"><span class="n">🔥 ${s.streak}</span><span class="l">Sērija (rekords ${s.bestStreak})</span></div>` +
    `<div class="card stat"><span class="n">${s.bestTest}%</span><span class="l">Personīgais testa rekords</span></div></div>` +
    `<div class="grid auto mt2">${achievements
      .map((a) => {
        const on = s.ach.includes(a.id);
        return `<div class="card badge ${on ? '' : 'off'}"><div class="em">${a.icon}</div><b>${esc(a.title)}</b><small>${esc(a.desc)}</small>${
          on ? '<span class="tag good">Iegūts</span>' : ''
        }</div>`;
      })
      .join('')}</div>`;
}

/* ---------- Profils ---------- */
function renderProfileView(root: HTMLElement): void {
  const s = store.get();
  store.visit({ route: 'profils', title: 'Mans profils' });
  root.innerHTML =
    '<div class="page-head"><h1>👤 Mans profils</h1></div><div class="grid cols-2"><div class="card"><h2>Iestatījumi</h2>' +
    `<label class="f">Vārds<input type="text" id="pn" value="${esc(s.name)}" placeholder="Tavs vārds"></label>` +
    `<label class="f">Mācību līmenis<select id="pl">${['8. klase', '9. klase', '10.–12. klase']
      .map((x) => `<option${x === s.level ? ' selected' : ''}>${x}</option>`)
      .join('')}</select></label>` +
    `<label class="f">Izskats</label><div class="chips" id="th"><button class="chip ${s.theme === 'dark' ? 'on' : ''}" data-t="dark">🌙 Tumšais</button><button class="chip ${s.theme === 'light' ? 'on' : ''}" data-t="light">☀️ Gaišais</button></div>` +
    '<label class="f mt">Valoda<select disabled><option>Latviešu</option></select></label><p class="muted">Citas valodas tiks pievienotas vēlāk.</p>' +
    '<div id="reset-wrap" class="mt"><button class="btn danger" id="rs">Dzēst visu progresu</button></div></div>' +
    `<div class="card"><h2>Statistika</h2><table><tr><td>Līmenis</td><td><b>${store.level()}</b> (${s.xp} XP)</td></tr>` +
    `<tr><td>Pabeigtās tēmas</td><td><b>${s.completed.length} / ${topics.length}</b></td></tr>` +
    `<tr><td>Atrisinātie uzdevumi</td><td><b>${s.solved}</b></td></tr>` +
    `<tr><td>Sasniegumi</td><td><b>${s.ach.length} / ${achievements.length}</b></td></tr>` +
    `<tr><td>Labākais tests</td><td><b>${s.bestTest}%</b></td></tr></table></div></div>` +
    `<div class="card mt"><h2>Testu rezultāti</h2>${
      s.history.length
        ? `<table><tr><th>Datums</th><th>Tests</th><th>Rezultāts</th></tr>${s.history
            .slice(0, 10)
            .map((x) => `<tr><td>${esc(x.date)}</td><td>${esc(x.name)}</td><td>${x.score} / ${x.total} (${x.pct}%)</td></tr>`)
            .join('')}</table>`
        : '<p class="muted">Vēl nav rezultātu.</p>'
    }</div>`;

  $<HTMLInputElement>('#pn', root)!.addEventListener('change', (e) => {
    s.name = (e.target as HTMLInputElement).value.trim();
    store.save();
    toast('Vārds saglabāts');
  });
  $<HTMLSelectElement>('#pl', root)!.addEventListener('change', (e) => {
    s.level = (e.target as HTMLSelectElement).value;
    store.save();
  });
  $<HTMLElement>('#th', root)!.onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-t]');
    if (!b || !b.dataset.t) return;
    applyTheme(b.dataset.t as 'dark' | 'light');
    $$<HTMLElement>('#th .chip', root).forEach((x) => x.classList.toggle('on', x === b));
  };

  // Safe two-step inline confirmation (works inside sandboxed iframes where window.confirm is blocked)
  const resetWrap = $<HTMLElement>('#reset-wrap', root)!;
  function bindResetBtn(): void {
    $<HTMLButtonElement>('#rs', resetWrap)!.onclick = () => {
      resetWrap.innerHTML =
        '<p class="no" style="margin-bottom:8px">Vai tiešām dzēst visu progresu? To nevar atsaukt.</p>' +
        '<div class="row"><button class="btn danger sm" id="rs-yes">Jā, dzēst visu</button><button class="btn sm" id="rs-no">Atcelt</button></div>';
      $<HTMLButtonElement>('#rs-yes', resetWrap)!.onclick = () => {
        store.reset();
        location.hash = '#/sakums';
        location.reload();
      };
      $<HTMLButtonElement>('#rs-no', resetWrap)!.onclick = () => {
        resetWrap.innerHTML = '<button class="btn danger" id="rs">Dzēst visu progresu</button>';
        bindResetBtn();
      };
    };
  }
  bindResetBtn();
}

const routes: Record<string, ViewFn> = {
  sakums: renderDashboardView,
  temas: renderTopicsView,
  tema: renderLessonView,
  simulacijas: renderSimsView,
  kalkulators: renderCalcView,
  uzdevumi: renderTestsView,
  skolotajs: renderTutorView,
  sasniegumi: renderAchView,
  abonements: renderPricingView,
  profils: renderProfileView,
  konts: renderAccountView,
};

let cleanup: CleanupFn | null = null;

function closeMenu(): void {
  $('#sidebar')?.classList.remove('open');
  $('#scrim')?.classList.remove('show');
  $('#menu-btn')?.setAttribute('aria-expanded', 'false');
}

export function route(): void {
  if (cleanup) {
    try {
      cleanup();
    } catch {
      // ignore cleanup error
    }
    cleanup = null;
  }
  const parts = location.hash.replace(/^#\/?/, '').split('/');
  const name = parts[0] || 'sakums';
  const viewFn = routes[name] || renderDashboardView;

  $$<HTMLAnchorElement>('#nav a').forEach((a) => {
    const active = a.dataset.route === name || (name === 'tema' && a.dataset.route === 'temas');
    a.classList.toggle('active', active);
    if (active) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });

  const root = $('#view')!;
  root.innerHTML = '';
  const c = viewFn(root, parts.slice(1));
  if (typeof c === 'function') cleanup = c;
  refreshSide();
  closeMenu();
  if (viewFn !== renderLessonView) window.scrollTo(0, 0);
}

export function initApp(): void {
  setRefreshSideHook(renderSidebarCard);
  setRerouteHook(route);

  const s = store.get();
  document.documentElement.dataset.theme = s.theme;
  updateThemeButtons();

  const toggleTheme = () => {
    applyTheme(store.get().theme === 'dark' ? 'light' : 'dark');
  };
  $('#theme-btn')?.addEventListener('click', toggleTheme);
  $('#theme-btn-top')?.addEventListener('click', toggleTheme);

  const menuBtn = $('#menu-btn');
  menuBtn?.addEventListener('click', () => {
    const open = $('#sidebar')?.classList.toggle('open');
    $('#scrim')?.classList.toggle('show', !!open);
    menuBtn.setAttribute('aria-expanded', String(!!open));
  });
  $('#scrim')?.addEventListener('click', closeMenu);

  window.addEventListener('hashchange', route);
  route();
  initAccountSyncBackground();
}
