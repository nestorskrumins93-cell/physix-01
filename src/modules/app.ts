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
import {
  initAccountSyncBackground,
  isAdmin,
  isLoggedIn,
  isPasswordRecovery,
  renderAccountView,
  setRerouteHook,
} from './account';
import { renderAdminView } from './admin';
import { comingSoon, renderLessonView, topicProgress, topics } from './lessons';
import { initCookieBanner, renderCookiesView, renderPrivacyView, renderTermsView } from './legal';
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

function applyAccessibility(notifyCanvas = false): void {
  const s = store.get();
  const rootEl = document.documentElement;
  const scale = s.fontScale || 'md';
  if (scale === 'md') delete rootEl.dataset.font;
  else rootEl.dataset.font = scale;

  if (s.highContrast) rootEl.dataset.contrast = 'high';
  else delete rootEl.dataset.contrast;

  if (s.reduceMotion) rootEl.dataset.motion = 'reduce';
  else delete rootEl.dataset.motion;

  if (s.wideReading) rootEl.dataset.reading = 'wide';
  else delete rootEl.dataset.reading;

  if (notifyCanvas) {
    invalidatePalette();
    window.dispatchEvent(new CustomEvent('fz:theme', { detail: s.theme }));
  }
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

function syncAdminNav(): void {
  const nav = $('#nav');
  const existing = $('#nav-admin');
  if (isLoggedIn() && isAdmin()) {
    if (!existing && nav) {
      const a = document.createElement('a');
      a.href = '#/admin';
      a.dataset.route = 'admin';
      a.id = 'nav-admin';
      a.innerHTML = '<i>👑</i>Administrators';
      nav.appendChild(a);
    }
  } else if (existing) {
    existing.remove();
  }
}

function renderSidebarCard(): void {
  applyAccessibility();
  const s = store.get();
  const lvl = store.level();
  const p = s.xp % 100;
  const pro = isPro();
  const mini = $('#xp-mini');
  if (mini) mini.textContent = `Lv ${lvl} · ${s.xp} XP`;
  const navProf = $('#nav-profile');
  if (navProf) {
    navProf.innerHTML = isLoggedIn() ? '<i>👤</i>Mans profils' : '<i>🔐</i>Konts';
  }
  syncAdminNav();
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
  const sb = $('#settings-bar');
  if (sb) {
    sb.innerHTML =
      `<button type="button" class="settings-bar-btn" id="open-settings-bar"><span>⚙️ Iestatījumi</span><small>${esc(s.level)}</small></button>`;
    $<HTMLButtonElement>('#open-settings-bar', sb)!.onclick = openSettingsDrawer;
  }
}

function closeSettingsDrawer(): void {
  const drawer = $('#settings-drawer');
  const backdrop = $('#settings-backdrop');
  if (drawer) drawer.hidden = true;
  if (backdrop) backdrop.hidden = true;
}

function renderSettingsDrawer(): void {
  const drawer = $('#settings-drawer');
  if (!drawer) return;
  const s = store.get();
  const loggedIn = isLoggedIn();
  const tutorLv = s.tutorLevel || 2;
  const fontScale = s.fontScale || 'md';
  const hasA11y = fontScale !== 'md' || !!s.highContrast || !!s.reduceMotion || !!s.wideReading;

  drawer.innerHTML =
    '<div class="row between" style="flex-wrap:nowrap">' +
    '<h2 style="margin:0">⚙️ Iestatījumi</h2>' +
    '<button type="button" class="icon-btn" id="close-settings" aria-label="Aizvērt iestatījumus">✕</button>' +
    '</div>' +
    '<div class="settings-section">' +
    '<label class="f"><b>Izskats</b></label>' +
    `<div class="chips" id="sd-theme">` +
    `<button type="button" class="chip ${s.theme === 'dark' ? 'on' : ''}" data-t="dark">🌙 Tumšais</button>` +
    `<button type="button" class="chip ${s.theme === 'light' ? 'on' : ''}" data-t="light">☀️ Gaišais</button>` +
    '</div></div>' +
    '<div class="settings-section">' +
    '<label class="f"><b>♿ Pieejamība — teksta izmērs</b></label>' +
    `<div class="chips" id="sd-font">` +
    `<button type="button" class="chip ${fontScale === 'md' ? 'on' : ''}" data-fs="md" aria-pressed="${fontScale === 'md'}">100%</button>` +
    `<button type="button" class="chip ${fontScale === 'lg' ? 'on' : ''}" data-fs="lg" aria-pressed="${fontScale === 'lg'}">112%</button>` +
    `<button type="button" class="chip ${fontScale === 'xl' ? 'on' : ''}" data-fs="xl" aria-pressed="${fontScale === 'xl'}">125%</button>` +
    '</div>' +
    '<label class="f mt"><b>Lasāmība un komforts</b></label>' +
    `<div class="chips" id="sd-a11y">` +
    `<button type="button" class="chip ${s.highContrast ? 'on' : ''}" data-a11y="highContrast" aria-pressed="${!!s.highContrast}">◐ Augsts kontrasts</button>` +
    `<button type="button" class="chip ${s.reduceMotion ? 'on' : ''}" data-a11y="reduceMotion" aria-pressed="${!!s.reduceMotion}">⏸ Mazāk kustību</button>` +
    `<button type="button" class="chip ${s.wideReading ? 'on' : ''}" data-a11y="wideReading" aria-pressed="${!!s.wideReading}">📖 Plašākas atstarpes</button>` +
    '</div>' +
    (hasA11y ? '<p style="margin:10px 0 0"><button type="button" class="btn sm" id="sd-a11y-reset">Atiestatīt pieejamību</button></p>' : '') +
    '</div>' +
    '<div class="settings-section">' +
    `<label class="f"><b>Mācību līmenis</b><select id="sd-level">${['8. klase', '9. klase', '10.–12. klase']
      .map((x) => `<option${x === s.level ? ' selected' : ''}>${x}</option>`)
      .join('')}</select></label>` +
    '<label class="f"><b>Skolotāja skaidrojuma dziļums</b></label>' +
    `<div class="chips" id="sd-tutor">${['Vienkārši', 'Vidēji', 'Dziļāk']
      .map((lbl, idx) => `<button type="button" class="chip ${tutorLv === idx + 1 ? 'on' : ''}" data-lv="${idx + 1}">${lbl}</button>`)
      .join('')}</div>` +
    '</div>' +
    (loggedIn
      ? `<div class="settings-section"><label class="f"><b>Vārds</b><input type="text" id="sd-name" value="${esc(s.name)}" placeholder="Tavs vārds"></label></div>`
      : '') +
    '<div class="settings-section">' +
    '<label class="f" style="margin-bottom:4px"><b>Valoda</b><select disabled><option>Latviešu</option></select></label>' +
    `<p class="muted" style="margin:8px 0 0"><a href="${loggedIn ? '#/profils' : '#/konts'}" id="sd-acc-link">${
      loggedIn ? '👤 Atvērt Mans profils →' : '🔐 Pieslēgties kontā / Physix Pro →'
    }</a></p>` +
    '</div>' +
    '<div class="settings-section" id="sd-reset-wrap">' +
    '<button type="button" class="btn danger sm" id="sd-rs">Dzēst lokālo progresu</button>' +
    '</div>' +
    '<div class="settings-section">' +
    '<p class="muted" style="font-size:.82rem;margin:0;display:flex;flex-wrap:wrap;gap:8px 12px">' +
    '<a href="#/noteikumi" class="sd-legal-link">Noteikumi</a>' +
    '<a href="#/privatums" class="sd-legal-link">Privātums</a>' +
    '<a href="#/sikdatnes" class="sd-legal-link">Sīkdatnes</a>' +
    '</p></div>';

  $<HTMLButtonElement>('#close-settings', drawer)!.onclick = closeSettingsDrawer;
  $<HTMLAnchorElement>('#sd-acc-link', drawer)!.onclick = closeSettingsDrawer;
  $$<HTMLAnchorElement>('.sd-legal-link', drawer).forEach((a) => {
    a.onclick = closeSettingsDrawer;
  });

  $<HTMLElement>('#sd-theme', drawer)!.onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-t]');
    if (!b || !b.dataset.t) return;
    applyTheme(b.dataset.t as 'dark' | 'light');
    renderSettingsDrawer();
    if (/^#\/(profils|konts|abonements|sasniegumi)/.test(location.hash)) route();
  };

  $<HTMLElement>('#sd-font', drawer)!.onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-fs]');
    if (!b || !b.dataset.fs) return;
    s.fontScale = b.dataset.fs as 'md' | 'lg' | 'xl';
    applyAccessibility();
    store.save();
    renderSettingsDrawer();
  };

  $<HTMLElement>('#sd-a11y', drawer)!.onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-a11y]');
    const key = b?.dataset.a11y as 'highContrast' | 'reduceMotion' | 'wideReading' | undefined;
    if (!key) return;
    s[key] = !s[key];
    applyAccessibility(key === 'highContrast');
    store.save();
    renderSettingsDrawer();
  };

  const a11yReset = $<HTMLButtonElement>('#sd-a11y-reset', drawer);
  if (a11yReset) {
    a11yReset.onclick = () => {
      s.fontScale = 'md';
      s.highContrast = false;
      s.reduceMotion = false;
      s.wideReading = false;
      applyAccessibility(true);
      store.save();
      renderSettingsDrawer();
    };
  }

  $<HTMLSelectElement>('#sd-level', drawer)!.onchange = (e) => {
    s.level = (e.target as HTMLSelectElement).value;
    store.save();
    refreshSide();
    toast('Mācību līmenis saglabāts');
    if (location.hash.startsWith('#/profils')) route();
  };

  $<HTMLElement>('#sd-tutor', drawer)!.onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-lv]');
    if (!b || !b.dataset.lv) return;
    s.tutorLevel = Number(b.dataset.lv);
    store.save();
    renderSettingsDrawer();
    if (location.hash.startsWith('#/skolotajs')) route();
  };

  const nameEl = $<HTMLInputElement>('#sd-name', drawer);
  if (nameEl) {
    nameEl.addEventListener('change', () => {
      s.name = nameEl.value.trim();
      store.save();
      toast('Vārds saglabāts');
      if (location.hash.startsWith('#/profils') || location.hash.startsWith('#/sakums')) route();
    });
  }

  const resetWrap = $<HTMLElement>('#sd-reset-wrap', drawer)!;
  function bindDrawerReset(): void {
    $<HTMLButtonElement>('#sd-rs', resetWrap)!.onclick = () => {
      resetWrap.innerHTML =
        '<p class="no" style="margin-bottom:8px">Vai tiešām dzēst visu progresu? To nevar atsaukt.</p>' +
        '<div class="row"><button type="button" class="btn danger sm" id="sd-rs-yes">Jā, dzēst visu</button><button type="button" class="btn sm" id="sd-rs-no">Atcelt</button></div>';
      $<HTMLButtonElement>('#sd-rs-yes', resetWrap)!.onclick = () => {
        store.reset();
        location.hash = '#/sakums';
        location.reload();
      };
      $<HTMLButtonElement>('#sd-rs-no', resetWrap)!.onclick = () => {
        resetWrap.innerHTML = '<button type="button" class="btn danger sm" id="sd-rs">Dzēst lokālo progresu</button>';
        bindDrawerReset();
      };
    };
  }
  bindDrawerReset();
}

function openSettingsDrawer(): void {
  closeMenu();
  renderSettingsDrawer();
  const drawer = $('#settings-drawer');
  const backdrop = $('#settings-backdrop');
  if (backdrop) backdrop.hidden = false;
  if (drawer) drawer.hidden = false;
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

  const loggedIn = isLoggedIn();
  root.innerHTML =
    '<div class="hero"><img class="atom" src="/logo.svg" alt="">' +
    `<div class="hero-copy"><h1>${hello}, ${esc(s.name || 'skolēn')}! 👋</h1><p class='muted'>Šodien ir lieliska diena, lai uzzinātu kaut ko jaunu par fiziku.</p>` +
    `<div class="row"><a class="btn primary" href="${cont}">▶ Turpināt mācīties</a><a class="btn" href="#/simulacijas">🧪 Simulācijas</a>` +
    (loggedIn && !s.name ? '<input type="text" id="nm" placeholder="Kā tevi sauc?" style="max-width:200px">' : '') +
    '</div></div></div>' +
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
    }</div><p class="mt">${
      loggedIn
        ? '<a href="#/sasniegumi">Skatīt visus →</a>'
        : '<a href="#/konts">🔐 Piesakies, lai saglabātu sasniegumus →</a>'
    }</p></div></div>`;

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
type TopicFilter = 'all' | 'mech' | 'heat' | 'em' | 'waves';

const TOPIC_GROUPS: Record<string, TopicFilter> = {
  'ko-maca-fizika': 'mech',
  kinematika: 'mech',
  newtons: 'mech',
  darbs: 'mech',
  'ideala-gaze': 'heat',
  siltums: 'heat',
  elektriba: 'em',
  magnetisms: 'em',
  vilni: 'waves',
  optika: 'waves',
};

function renderTopicsView(root: HTMLElement): void {
  const s = store.get();
  store.visit({ route: 'temas', title: 'Mācību tēmas' });
  let filter: TopicFilter = 'all';

  const filters: [TopicFilter, string][] = [
    ['all', `Visas (${topics.length})`],
    ['mech', 'Pamati un mehānika'],
    ['heat', 'Siltums'],
    ['em', 'Elektrība un magnētisms'],
    ['waves', 'Viļņi un optika'],
  ];

  function draw(): void {
    const visible = filter === 'all' ? topics : topics.filter((t) => TOPIC_GROUPS[t.id] === filter);
    const pro = isPro();
    root.innerHTML =
      '<div class="page-head"><h1>📚 Mācību tēmas</h1><p>Katrai tēmai ir teorija, formulas, piemēri, interaktīvi uzdevumi un pašpārbaude.</p></div>' +
      `<div class="seg-tabs" role="tablist" aria-label="Tēmu kategorijas">${filters
        .map(
          ([key, label]) =>
            `<button type="button" role="tab" aria-selected="${key === filter}" class="seg-tab${
              key === filter ? ' on' : ''
            }" data-filter="${key}">${esc(label)}</button>`
        )
        .join('')}</div>` +
      `<div class="grid auto">${visible
        .map((t) => {
          const p = Math.round(topicProgress(t) * 100);
          const access = !t.freeSteps || pro
            ? '<span class="ok">✔ Pilna piekļuve</span>'
            : `<span>🔒 ${t.freeSteps.length === 1 ? '1 solis bez maksas' : `${t.freeSteps.length} soļi bez maksas`} · Pro</span>`;
          return (
            `<a class="card link glow" href="#/tema/${t.id}"><div class="icon-lg">${t.icon}</div>` +
            `<h2>${t.no}. ${esc(t.title)}</h2>` +
            `<div class="meta-line"><span>${esc(t.grade)}</span><span aria-hidden="true">·</span>${access}</div>` +
            `<p class="muted">${esc(t.desc)}</p><div class="bar"><i style="width:${p}%"></i></div>` +
            `<small class="muted">${p}% apgūts · ${t.steps.length} soļi${s.completed.includes(t.id) ? ' · ✔ pabeigta' : ''}</small></a>`
          );
        })
        .join('')}</div>` +
      (comingSoon.length
        ? `<h2 class="mt2">Drīzumā</h2><div class="meta-line">${comingSoon.map((x) => `<span>🔒 ${esc(x)}</span>`).join('<span aria-hidden="true">·</span>')}</div>`
        : '');

    $$<HTMLButtonElement>('[data-filter]', root).forEach((btn) => {
      btn.onclick = () => {
        filter = (btn.dataset.filter as TopicFilter) || 'all';
        draw();
      };
    });
  }

  draw();
}

/* ---------- Apvienotā profila lapa (Profils + Konts + Physix Pro + Sasniegumi) ---------- */
type ProfileTab = 'all' | 'profils' | 'konts' | 'pro' | 'sasniegumi';

function renderProfileHubView(root: HTMLElement, _params?: string[], initialSection?: ProfileTab): void {
  const loggedIn = isLoggedIn();
  if (!loggedIn) {
    store.visit({ route: 'konts', title: 'Konts' });
    root.innerHTML =
      '<div class="page-head"><h1>🔐 Konts un Physix Pro</h1><p>Piesakies vai izveido kontu, lai saglabātu savu profilu, progresu, sasniegumus un Physix Pro abonementu visās ierīcēs.</p></div>' +
      '<section id="sec-konts"></section>' +
      '<section id="sec-pro" class="mt2"></section>';

    const secKonts = $<HTMLElement>('#sec-konts', root)!;
    const secPro = $<HTMLElement>('#sec-pro', root)!;
    renderAccountView(secKonts, { embedded: true });
    renderPricingView(secPro, { embedded: true });

    secPro.addEventListener('click', (e) => {
      const link = (e.target as Element).closest('a[href="#/konts"]');
      if (!link) return;
      e.preventDefault();
      secKonts.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => $<HTMLInputElement>('#ep', secKonts)?.focus(), 200);
    });

    if (initialSection === 'pro') {
      setTimeout(() => secPro.scrollIntoView({ behavior: 'smooth', block: 'start' }), 40);
    }
    return;
  }

  const s = store.get();
  store.visit({ route: 'profils', title: 'Mans profils' });
  const lvl = store.level();

  let activeTab: ProfileTab = 'all';

  const tabs: [ProfileTab, string][] = [
    ['all', 'Viss'],
    ['profils', '👤 Profils'],
    ['konts', '🔐 Konts'],
    ['pro', '💎 Physix Pro'],
    ['sasniegumi', '🏆 Sasniegumi'],
  ];

  root.innerHTML =
    '<div class="page-head"><h1>👤 Mans profils</h1><p>Iestatījumi, mākoņa konts, Physix Pro abonements un sasniegumi — viss tiek saglabāts tavā kontā.</p></div>' +
    `<div class="seg-tabs" id="profile-tabs" role="tablist" aria-label="Profila sadaļas">${tabs
      .map(
        ([key, label]) =>
          `<button type="button" role="tab" aria-selected="${key === activeTab}" class="seg-tab${
            key === activeTab ? ' on' : ''
          }" data-ptab="${key}">${esc(label)}</button>`
      )
      .join('')}</div>` +
    '<section id="sec-profils">' +
    '<div class="grid cols-2"><div class="card"><h2>Iestatījumi</h2>' +
    `<label class="f">Vārds<input type="text" id="pn" value="${esc(s.name)}" placeholder="Tavs vārds"></label>` +
    `<label class="f">Mācību līmenis<select id="pl">${['8. klase', '9. klase', '10.–12. klase']
      .map((x) => `<option${x === s.level ? ' selected' : ''}>${x}</option>`)
      .join('')}</select></label>` +
    `<label class="f">Izskats</label><div class="chips" id="th"><button class="chip ${s.theme === 'dark' ? 'on' : ''}" data-t="dark">🌙 Tumšais</button><button class="chip ${s.theme === 'light' ? 'on' : ''}" data-t="light">☀️ Gaišais</button></div>` +
    '<label class="f mt">Valoda<select disabled><option>Latviešu</option></select></label><p class="muted">Citas valodas tiks pievienotas vēlāk.</p>' +
    '<div id="reset-wrap" class="mt"><button class="btn danger" id="rs">Dzēst visu progresu</button></div></div>' +
    `<div class="card"><h2>Statistika</h2><table><tr><td>Līmenis</td><td><b>${lvl}</b> (${s.xp} XP)</td></tr>` +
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
    }</div></section>` +
    '<section id="sec-konts" class="mt2"></section>' +
    '<section id="sec-pro" class="mt2"></section>' +
    '<section id="sec-sasniegumi" class="mt2">' +
    '<h2 style="margin-bottom:12px">🏆 Sasniegumi</h2>' +
    `<div class="grid cols-4"><div class="card stat"><span class="n">Lv ${lvl}</span><span class="l">Līmenis</span><div class="bar" style="margin-top:8px"><i style="width:${s.xp % 100}%"></i></div></div>` +
    `<div class="card stat"><span class="n">${s.xp}</span><span class="l">Kopā XP</span></div>` +
    `<div class="card stat"><span class="n">🔥 ${s.streak}</span><span class="l">Sērija (rekords ${s.bestStreak})</span></div>` +
    `<div class="card stat"><span class="n">${s.bestTest}%</span><span class="l">Personīgais testa rekords</span></div></div>` +
    `<div class="grid auto mt">${achievements
      .map((a) => {
        const on = s.ach.includes(a.id);
        return `<div class="card badge ${on ? '' : 'off'}"><div class="em">${a.icon}</div><b>${esc(a.title)}</b><small>${esc(a.desc)}</small>${
          on ? '<span class="tag good">Iegūts</span>' : ''
        }</div>`;
      })
      .join('')}</div></section>`;

  const secProfils = $<HTMLElement>('#sec-profils', root)!;
  const secKonts = $<HTMLElement>('#sec-konts', root)!;
  const secPro = $<HTMLElement>('#sec-pro', root)!;
  const secSasniegumi = $<HTMLElement>('#sec-sasniegumi', root)!;

  renderAccountView(secKonts, { embedded: true });
  renderPricingView(secPro, { embedded: true });

  secPro.addEventListener('click', (e) => {
    const link = (e.target as Element).closest('a[href="#/konts"]');
    if (!link) return;
    e.preventDefault();
    if (secKonts.style.display === 'none') {
      applyTab('konts');
    }
    secKonts.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => $<HTMLInputElement>('#ep', secKonts)?.focus(), 200);
  });

  function applyTab(tab: ProfileTab): void {
    activeTab = tab;
    $$<HTMLButtonElement>('[data-ptab]', root).forEach((b) => {
      const on = b.dataset.ptab === tab;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', String(on));
    });
    secProfils.style.display = tab === 'all' || tab === 'profils' ? '' : 'none';
    secKonts.style.display = tab === 'all' || tab === 'konts' ? '' : 'none';
    secPro.style.display = tab === 'all' || tab === 'pro' ? '' : 'none';
    secSasniegumi.style.display = tab === 'all' || tab === 'sasniegumi' ? '' : 'none';
  }

  $$<HTMLButtonElement>('[data-ptab]', root).forEach((btn) => {
    btn.onclick = () => {
      applyTab((btn.dataset.ptab as ProfileTab) || 'all');
    };
  });

  if (isPasswordRecovery()) {
    applyTab('konts');
    setTimeout(() => {
      secKonts.scrollIntoView({ behavior: 'smooth', block: 'start' });
      $<HTMLInputElement>('#jp', secKonts)?.focus();
    }, 60);
  } else if (initialSection && initialSection !== 'all') {
    const targetMap: Record<Exclude<ProfileTab, 'all'>, HTMLElement> = {
      profils: secProfils,
      konts: secKonts,
      pro: secPro,
      sasniegumi: secSasniegumi,
    };
    const target = targetMap[initialSection];
    if (target) {
      setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 40);
    }
  }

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
  uzdevumi: renderTestsView,
  skolotajs: renderTutorView,
  sasniegumi: (root, params) => renderProfileHubView(root, params, 'sasniegumi'),
  abonements: (root, params) => renderProfileHubView(root, params, 'pro'),
  profils: (root, params) => renderProfileHubView(root, params),
  konts: (root, params) => renderProfileHubView(root, params, 'konts'),
  noteikumi: renderTermsView,
  privatums: renderPrivacyView,
  sikdatnes: renderCookiesView,
  admin: renderAdminView,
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
  const viewFn =
    name === 'admin' && (!isLoggedIn() || !isAdmin()) ? renderDashboardView : routes[name] || renderDashboardView;

  syncAdminNav();

  $$<HTMLAnchorElement>('#nav a').forEach((a) => {
    const active =
      a.dataset.route === name ||
      (name === 'tema' && a.dataset.route === 'temas') ||
      ((name === 'abonements' || name === 'konts' || name === 'sasniegumi') && a.dataset.route === 'profils');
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
  applyAccessibility();
  updateThemeButtons();

  const toggleTheme = () => {
    applyTheme(store.get().theme === 'dark' ? 'light' : 'dark');
  };
  $('#theme-btn')?.addEventListener('click', toggleTheme);
  $('#theme-btn-top')?.addEventListener('click', toggleTheme);
  $('#settings-btn-top')?.addEventListener('click', openSettingsDrawer);
  $('#settings-backdrop')?.addEventListener('click', closeSettingsDrawer);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSettingsDrawer();
  });

  const menuBtn = $('#menu-btn');
  menuBtn?.addEventListener('click', () => {
    const open = $('#sidebar')?.classList.toggle('open');
    $('#scrim')?.classList.toggle('show', !!open);
    menuBtn.setAttribute('aria-expanded', String(!!open));
  });
  $('#scrim')?.addEventListener('click', closeMenu);

  window.addEventListener('hashchange', route);
  route();
  initCookieBanner();
  initAccountSyncBackground();
}
