import { icon } from '../core/icons';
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
  getUserEmail,
  initAccountSyncBackground,
  isAdmin,
  isLoggedIn,
  isPasswordRecovery,
  renderAccountView,
  setRerouteHook,
} from './account';
import { renderAdminView } from './admin';
import { CLASS_SECTIONS, comingSoon, renderLessonView, topicProgress, topics } from './lessons';
import { initCookieBanner, renderCookiesView, renderPrivacyView, renderTermsView } from './legal';
import { isPro, renderPricingView } from './paywall';
import { renderSimsView, sims } from './sims';
import { renderTestsView, tasks } from './tests';
import { renderTutorView } from './tutor';
import { renderKursiView } from './kursi';
import type { CleanupFn, SchoolClass, ViewFn } from '../types';

const achievements = createAchievements(() => sims.length);
setAchievementsProvider(achievements);

function overallProgress(): number {
  const s = store.get();
  const lp = topics.reduce((a, t) => a + topicProgress(t), 0) / topics.length;
  return Math.round((lp * 0.7 + (s.bestTest / 100) * 0.3) * 100);
}

function updateThemeButtons(): void {
  const isLight = store.get().theme === 'light';
  const ic = icon(isLight ? 'sun' : 'moon', 17);
  const label = isLight ? 'Tumšais režīms' : 'Gaišais režīms';
  const b1 = $('#theme-btn');
  const b2 = $('#theme-btn-top');
  if (b1) b1.innerHTML = `${icon(isLight ? 'moon' : 'sun', 16)}<span>${label}</span>`;
  if (b2) b2.innerHTML = ic;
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
      a.innerHTML = `<span class="nav-ic">${icon('crown', 18)}</span><span>Administrators</span>`;
      nav.appendChild(a);
    }
  } else if (existing) {
    existing.remove();
  }
}

function renderSidebarCard(): void {
  applyAccessibility();
  const s = store.get();
  const loggedIn = isLoggedIn();
  const pro = isPro();
  const isLight = s.theme === 'light';
  const activeRoute = (location.hash.replace(/^#\/?/, '').split('/')[0] || 'sakums');
  const onProfileRoute = /^(profils|konts|abonements|sasniegumi)$/.test(activeRoute);

  syncAdminNav();

  const sf = $('#side-footer');
  if (sf) {
    const displayName = s.name.trim() || getUserEmail() || 'Mans profils';
    const accountBlock = loggedIn
      ? `<a class="side-user-link${onProfileRoute ? ' active' : ''}" href="#/profils">${icon('user', 17)}<span>${esc(displayName)}</span></a>` +
        (pro
          ? `<div class="side-pro-status">${icon('diamond', 15)}<span>Physix Pro aktīvs</span></div>`
          : '<a class="btn primary side-cta" href="#/abonements">Physix Pro</a>')
      : '<a class="btn primary side-cta" href="#/konts">Izveidot kontu</a>' +
        '<a class="btn side-cta" href="#/konts">Pieteikties</a>';

    sf.innerHTML =
      accountBlock +
      `<button type="button" class="side-util-btn" id="theme-btn">${icon(isLight ? 'moon' : 'sun', 16)}<span>${
        isLight ? 'Tumšais režīms' : 'Gaišais režīms'
      }</span></button>`;

    $<HTMLButtonElement>('#theme-btn', sf)!.onclick = () => {
      applyTheme(store.get().theme === 'dark' ? 'light' : 'dark');
    };
  }
  updateThemeButtons();
}

/* ---------- Sākums (vienkārša sākumlapa un iepazīšanās) ---------- */
function renderStartView(root: HTMLElement): void {
  const s = store.get();
  const prog = overallProgress();
  const loggedIn = isLoggedIn();
  const resumeHref = s.lastTopic ? `#/tema/${s.lastTopic}/${s.lastStep}` : '';
  const resumeTopic = s.lastTopic ? topics.find((t) => t.id === s.lastTopic) : null;

  root.innerHTML =
    '<section class="start-hero">' +
    '<img class="start-mark" src="/logo.svg" alt="" />' +
    '<h1>Mācies fiziku vienkārši un uzskatāmi</h1>' +
    '<p class="start-lead">Physix ir Latvijas skolēnu mācību uzņēmuma veidota fizikas platforma 8.–12. klasei. Teorija soli pa solim, reāllaika simulācijas un testi vienā sakārtotā vidē.</p>' +
    '<div class="start-actions">' +
    '<a class="btn primary" href="#/temas">Sākt mācīties</a>' +
    '<a class="btn" href="#/simulacijas">Atvērt simulācijas</a>' +
    '</div>' +
    (resumeTopic
      ? `<p class="start-resume">Turpināt pēdējo tēmu: <a href="${resumeHref}">${esc(resumeTopic.title)}</a></p>`
      : '') +
    '</section>' +
    '<section class="start-section">' +
    '<div class="start-head"><h2>Viss mācībām vienā vietā</h2><p>Četri savstarpēji saistīti rīki, lai saprastu likumus praksē un sagatavotos pārbaudes darbiem.</p></div>' +
    '<div class="grid cols-2">' +
    `<a class="start-card" href="#/temas"><div>${icon('book', 22)}</div><h3>Tēmas</h3><p>10 mācību tēmas sadalītas pa klasēm (8.–12. klase) — no pamatiem un mehānikas līdz elektrībai un optikai.</p><span class="start-card-go">Skatīt tēmas</span></a>` +
    `<a class="start-card" href="#/simulacijas"><div>${icon('flask', 22)}</div><h3>Simulācijas</h3><p>${sims.length} interaktīvas laboratorijas, kur var mainīt lielumus un uzreiz redzēt formulas darbībā.</p><span class="start-card-go">Atvērt simulācijas</span></a>` +
    `<a class="start-card" href="#/uzdevumi"><div>${icon('checkSquare', 22)}</div><h3>Testi</h3><p>Trīs grūtības pakāpes ar tūlītēju pārbaudi, skaidrojumu un kļūdu analīzi.</p><span class="start-card-go">Pildīt testu</span></a>` +
    `<a class="start-card" href="#/skolotajs"><div>${icon('message', 22)}</div><h3>Skolotājs</h3><p>Skaidrojumi tavā klases līmenī, aprēķinu soļi un formulu palīgs jebkurā brīdī.</p><span class="start-card-go">Uzdot jautājumu</span></a>` +
    '</div></section>' +
    '<section class="start-section start-about">' +
    '<div class="start-about-copy">' +
    '<h2>Par Physix</h2>' +
    '<p>Mēs esam skolēnu mācību uzņēmums programmā Junior Achievement Latvia. Physix radās ar vienkāršu mērķi — aizstāt sausu formulu iegaumēšanu ar skaidriem piemēriem un vizuāliem eksperimentiem latviešu valodā.</p>' +
    '<p>Platforma strādā tieši pārlūkā bez liekiem iestatījumiem: vari sākt mācīties uzreiz kā viesis vai pieslēgties kontam, lai progress saglabātos visās ierīcēs.</p>' +
    '<div class="start-meta"><span>8.–12. klase</span><i class="sep" aria-hidden="true"></i><span>Latviešu valodā</span><i class="sep" aria-hidden="true"></i><span>JA Latvia SMU</span></div>' +
    '</div>' +
    '<div class="start-steps">' +
    '<div class="start-step"><b>01. Izvēlies tēmu vai laboratoriju</b><span>Atver vajadzīgo fizikas nodaļu vai palaid simulāciju.</span></div>' +
    '<div class="start-step"><b>02. Pārbaudi izpratni uzreiz</b><span>Eksperimentē ar skaitļiem un atrisini pārbaudes uzdevumus.</span></div>' +
    '<div class="start-step"><b>03. Seko līdzi izaugsmei</b><span>Saglabā savus rezultātus un skaties, kuras tēmas jau apgūtas.</span></div>' +
    '</div></section>' +
    '<section class="start-cta-band">' +
    (loggedIn
      ? `<div><h2>Tavs progress: ${prog}% apgūts</h2><p>Pārskati savus rezultātus, dienas uzdevumu un statistiku savā profilā.</p></div><a class="btn primary" href="#/profils">Atvērt manu profilu</a>`
      : '<div><h2>Gatavs sākt savā tempā?</h2><p>Pirmās tēmas un pamata simulācijas ir pieejamas bez maksas uzreiz.</p></div><a class="btn primary" href="#/konts">Pieteikties vai izveidot kontu</a>') +
    '</section>';
}

/* ---------- Tēmas (sadalītas pa klasēm) ---------- */
type ClassFilter = 'all' | SchoolClass;

function renderTopicsView(root: HTMLElement, rest: string[] = []): void {
  const s = store.get();
  store.visit({ route: 'temas', title: 'Mācību tēmas' });

  const slugMatch = rest[0] ? CLASS_SECTIONS.find((c) => c.slug === rest[0]) : undefined;
  let filter: ClassFilter = slugMatch ? slugMatch.id : 'all';

  const filters: [ClassFilter, string][] = [
    ['all', `Visas klases (${topics.length})`],
    ...CLASS_SECTIONS.map((c): [ClassFilter, string] => [
      c.id,
      `${c.id} (${topics.filter((t) => t.klase === c.id).length})`,
    ]),
  ];

  function draw(): void {
    const pro = isPro();
    const visibleSections =
      filter === 'all' ? CLASS_SECTIONS : CLASS_SECTIONS.filter((c) => c.id === filter);

    const sectionsHtml = visibleSections
      .map((sec) => {
        const list = topics.filter((t) => t.klase === sec.id);
        const doneCount = list.filter((t) => s.completed.includes(t.id)).length;
        const isUserClass = s.level === sec.id;
        const soonList = comingSoon.filter((x) => x.klase === sec.id);

        return (
          '<section class="class-section">' +
          '<div class="class-head">' +
          `<div><h2>${esc(sec.id)}</h2><p class="muted">${esc(sec.desc)}</p></div>` +
          `<div class="class-meta">${list.length} tēmas<i class="sep" aria-hidden="true"></i>${doneCount} pabeigtas${
            isUserClass ? '<i class="sep" aria-hidden="true"></i>Tava klase' : ''
          }</div>` +
          '</div>' +
          `<div class="grid auto">${list
            .map((t) => {
              const p = Math.round(topicProgress(t) * 100);
              const access =
                !t.freeSteps || pro
                  ? '<span class="ok">✓ Pilna piekļuve</span>'
                  : `<span>${icon('lock', 13)} ${
                      t.freeSteps.length === 1 ? '1 solis bez maksas' : `${t.freeSteps.length} soļi bez maksas`
                    }<i class="sep" aria-hidden="true"></i>Pro</span>`;
              return (
                `<a class="card link glow" href="#/tema/${t.id}">` +
                `<h2>${t.no}. ${esc(t.title)}</h2>` +
                `<div class="meta-line"><span>${esc(t.grade)}</span><i class="sep" aria-hidden="true"></i>${access}</div>` +
                `<p class="muted">${esc(t.desc)}</p><div class="bar"><i style="width:${p}%"></i></div>` +
                `<small class="muted">${p}% apgūts<i class="sep"></i>${t.steps.length} soļi${
                  s.completed.includes(t.id) ? '<i class="sep"></i>✓ pabeigta' : ''
                }</small></a>`
              );
            })
            .join('')}</div>` +
          (soonList.length
            ? `<div class="meta-line mt">${soonList
                .map((x) => `<span>${icon('lock', 13)} Drīzumā: ${esc(x.title)}</span>`)
                .join('<i class="sep" aria-hidden="true"></i>')}</div>`
            : '') +
          '</section>'
        );
      })
      .join('');

    root.innerHTML =
      '<div class="page-head"><h1>Mācību tēmas pa klasēm</h1><p>Izvēlies klasi vai pārlūko visu programmu. Katrā tēmā ir teorija, formulas, piemēri, uzdevumi un pašpārbaude.</p></div>' +
      `<div class="seg-tabs" role="tablist" aria-label="Klases">${filters
        .map(
          ([key, label]) =>
            `<button type="button" role="tab" aria-selected="${key === filter}" class="seg-tab${
              key === filter ? ' on' : ''
            }" data-filter="${esc(key)}">${esc(label)}</button>`
        )
        .join('')}</div>` +
      sectionsHtml;

    $$<HTMLButtonElement>('[data-filter]', root).forEach((btn) => {
      btn.onclick = () => {
        filter = (btn.dataset.filter as ClassFilter) || 'all';
        const targetSlug = filter === 'all' ? '' : CLASS_SECTIONS.find((c) => c.id === filter)?.slug || '';
        history.replaceState(null, '', targetSlug ? `#/temas/${targetSlug}` : '#/temas');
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
      '<div class="page-head"><h1>Konts un Physix Pro</h1><p>Piesakies vai izveido kontu, lai saglabātu savu profilu, progresu, sasniegumus un Physix Pro abonementu visās ierīcēs.</p></div>' +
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

  let activeTab: ProfileTab = 'all';

  const tabs: [ProfileTab, string][] = [
    ['all', 'Viss'],
    ['profils', 'Profils'],
    ['konts', 'Konts'],
    ['pro', 'Physix Pro'],
    ['sasniegumi', 'Sasniegumi'],
  ];

  root.innerHTML =
    '<div class="page-head"><h1>Mans profils</h1><p>Konts, mācību līmenis, Physix Pro abonements un sasniegumi — viss tiek saglabāts tavā kontā.</p></div>' +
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
    `<label class="f">Izskats</label><div class="chips" id="th"><button class="chip ${s.theme === 'dark' ? 'on' : ''}" data-t="dark">Tumšais</button><button class="chip ${s.theme === 'light' ? 'on' : ''}" data-t="light">Gaišais</button></div>` +
    '<label class="f mt">Valoda<select disabled><option>Latviešu</option></select></label><p class="muted">Citas valodas tiks pievienotas vēlāk.</p>' +
    '<div id="reset-wrap" class="mt"><button class="btn danger" id="rs">Dzēst visu progresu</button></div></div>' +
    `<div class="card"><h2>Statistika</h2><table><tr><td>Līmenis</td><td><b>${lvl}</b> (${s.xp} XP)</td></tr>` +
    `<tr><td>Pabeigtās tēmas</td><td><b>${s.completed.length} / ${topics.length}</b></td></tr>` +
    `<tr><td>Atrisinātie uzdevumi</td><td><b>${s.solved}</b></td></tr>` +
    `<tr><td>Sasniegumi</td><td><b>${s.ach.length} / ${achievements.length}</b></td></tr>` +
    `<tr><td>Labākais tests</td><td><b>${s.bestTest}%</b></td></tr></table></div></div>` +
    `<div class="grid cols-2 mt"><div class="card"><h2>XP pēdējās 7 dienās</h2>${chart}</div><div class="card glow" id="daily"></div></div>` +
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
    '<h2 style="margin-bottom:12px">Sasniegumi</h2>' +
    `<div class="grid cols-4"><div class="card stat"><span class="n">Lv ${lvl}</span><span class="l">Līmenis</span><div class="bar" style="margin-top:8px"><i style="width:${s.xp % 100}%"></i></div></div>` +
    `<div class="card stat"><span class="n">${s.xp}</span><span class="l">Kopā XP</span></div>` +
    `<div class="card stat"><span class="n">${s.streak} d.</span><span class="l">Sērija (rekords ${s.bestStreak})</span></div>` +
    `<div class="card stat"><span class="n">${s.bestTest}%</span><span class="l">Personīgais testa rekords</span></div></div>` +
    `<div class="grid auto mt">${achievements
      .map((a) => {
        const on = s.ach.includes(a.id);
        return `<div class="card badge ${on ? '' : 'off'}"><b>${esc(a.title)}</b><small>${esc(a.desc)}</small>${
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
  const dc = $<HTMLElement>('#daily', root);
  if (dc) {
    const drawDaily = (): void => {
      dc.innerHTML =
        '<h2>Dienas uzdevums</h2>' +
        (s.daily[today]
          ? `<p class="ok">✓ Šodien atrisināts! Atgriezies rīt.</p><p class="muted">${esc(task.explain)}</p>`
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
    };
    drawDaily();
  }
}

const routes: Record<string, ViewFn> = {
  sakums: renderStartView,
  temas: renderTopicsView,
  kurss: renderKursiView,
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
    name === 'admin' && (!isLoggedIn() || !isAdmin()) ? renderStartView : routes[name] || renderStartView;

  document.body.classList.toggle('is-start-page', viewFn === renderStartView);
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
  initCookieBanner();
  initAccountSyncBackground();
}
