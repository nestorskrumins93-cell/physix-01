import { icon } from '../core/icons';
import { $, $$, esc, iet, invalidatePalette, refreshSide, setAchievementsProvider, setRefreshSideHook, store, toast } from '../core/store';
import { createAchievements } from '../data/questions';
import { KURSI, NODARBIBU_SKAITS } from '../data/kursi-saraksts';
import {
  dzestMakoni,
  getUserEmail,
  initAccountSyncBackground,
  isAdmin,
  isLoggedIn,
  isPasswordRecovery,
  renderAccountView,
  setRerouteHook,
} from './account';
import { renderLessonView, topics } from './lessons';
import { initCookieBanner, renderCookiesView, renderPrivacyView, renderTermsView } from './legal';
import { bezmaksasSim, isPro, renderPricingView } from './paywall';
import { renderSimsView, sims } from './sims';
import { animacijuPoga, cikPabeigts, kronis, limenaJosla, mazKustibas, planeta, skanasPoga, tagadejais, zvaigznes } from './spele';
import { tasks } from './tests';
import type { CleanupFn, ViewFn } from '../types';

const achievements = createAchievements(() => sims.length);
setAchievementsProvider(achievements);

function overallProgress(): number {
  const s = store.get();
  return Math.round(((s.kursi.length / NODARBIBU_SKAITS) * 0.7 + (s.bestTest / 100) * 0.3) * 100);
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

  if (mazKustibas()) rootEl.dataset.motion = 'reduce';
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
      a.href = '/admin';
      a.dataset.route = 'admin';
      a.id = 'nav-admin';
      a.innerHTML = `<span class="nav-ic">${icon('settings', 18)}</span><span>Administrators</span>`;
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
  const activeRoute = location.pathname.split('/')[1] || 'sakums';
  const onProfileRoute = /^(profils|konts|abonements|sasniegumi)$/.test(activeRoute);

  syncAdminNav();

  const sf = $('#side-footer');
  if (sf) {
    const displayName = s.name.trim() || getUserEmail() || 'Mans profils';
    const accountBlock = loggedIn
      ? `<a class="side-user-link${onProfileRoute ? ' active' : ''}" href="/profils">${icon('profile', 17)}<span>${esc(displayName)}</span></a>` +
        (pro
          ? `<div class="side-pro-status">${icon('certificate', 15)}<span>Physix Pro aktīvs</span></div>`
          : '<a class="btn primary side-cta" href="/abonements">Physix Pro</a>')
      : '<a class="btn primary side-cta" href="/konts">Pieteikties / izveidot kontu</a>';

    sf.innerHTML =
      limenaJosla() +
      accountBlock +
      skanasPoga('side-util-btn', true) +
      animacijuPoga() +
      `<button type="button" class="side-util-btn" id="theme-btn">${icon(isLight ? 'moon' : 'sun', 16)}<span>${
        isLight ? 'Tumšais režīms' : 'Gaišais režīms'
      }</span></button>`;

    $<HTMLButtonElement>('#anim-btn', sf)!.onclick = () => {
      s.reduceMotion = !s.reduceMotion;
      store.save();
      renderSidebarCard();
    };
    $<HTMLButtonElement>('#theme-btn', sf)!.onclick = () => {
      applyTheme(store.get().theme === 'dark' ? 'light' : 'dark');
    };
  }
  $('#xp-top')!.innerHTML = `<b>${store.level()}. līm.</b> ${icon('streak', 14)} ${s.streak}`;
  updateThemeButtons();
}

/* ---------- Sākums (vienkārša sākumlapa un iepazīšanās) ---------- */
function renderStartView(root: HTMLElement): void {
  const s = store.get();
  const prog = overallProgress();
  const loggedIn = isLoggedIn();
  const resumeHref = s.lastTopic ? `/tema/${s.lastTopic}/${s.lastStep}` : '';
  const resumeTopic = s.lastTopic ? topics.find((t) => t.id === s.lastTopic) : null;
  const [tId, , tNos, tN] = tagadejais();

  root.innerHTML =
    '<section class="start-hero">' +
    `<div class="start-planeta">${planeta(tId, 150, 'priecigs')}<img src="/logo.svg" alt="" /></div>` +
    '<h1>Mācies fiziku vienkārši un uzskatāmi</h1>' +
    '<p class="start-lead">Physix ir Latvijas skolēnu mācību uzņēmuma veidota fizikas platforma 8.–12. klasei. Katrs temats ir planēta: izej līmeņus, krāj zvaigznes un uzvari bosu.</p>' +
    '<div class="start-actions">' +
    (s.kursi.length
      ? `<a class="btn primary" href="/kurss/${tId}">Turpināt: ${tId} ${esc(tNos)}</a><a class="btn" href="/kurss">Visas planētas</a>`
      : '<a class="btn primary" href="/kurss">Sākt mācīties</a>') +
    '<a class="btn" href="/simulacijas">Atvērt simulācijas</a>' +
    '</div>' +
    (resumeTopic ? `<p class="start-resume">Turpināt pēdējo tēmu: <a href="${resumeHref}">${esc(resumeTopic.title)}</a></p>` : '') +
    (s.kursi.length ? `<p class="start-resume">Uz šīs planētas pabeigti ${cikPabeigts(tId)} no ${tN} līmeņiem.</p>` : '') +
    '</section>' +
    '<section class="start-section"><div class="card" id="daily"></div></section>' +
    '<section class="start-section">' +
    '<div class="start-head"><h2>Viss mācībām vienā vietā</h2><p>Trīs savstarpēji saistīti rīki, lai saprastu likumus praksē un sagatavotos pārbaudes darbiem.</p></div>' +
    '<div class="grid cols-3">' +
    `<a class="start-card" href="/kurss"><div>${icon('lessons', 22)}</div><h3>Nodarbības</h3><p>${KURSI.length} temati un ${NODARBIBU_SKAITS} nodarbības 8.–12. klasei un papildus tēmās ar pašpārbaudi un simulācijām.</p><span class="start-card-go">Skatīt nodarbības</span></a>` +
    `<a class="start-card" href="/simulacijas"><div>${icon('simulations', 22)}</div><h3>Simulācijas</h3><p>${sims.length} interaktīvas laboratorijas, kur var mainīt lielumus un uzreiz redzēt formulas darbībā.</p><span class="start-card-go">Atvērt simulācijas</span></a>` +
    `<a class="start-card" href="/eksameni"><div>${icon('exams', 22)}</div><h3>Eksāmeni</h3><p>Klases eksāmeni un temata pārbaudes darbi 8.–12. klasei ar atzīmi 10 ballu skalā.</p><span class="start-card-go">Kārtot eksāmenu</span></a>` +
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
      ? `<div><h2>Tavs progress: ${prog}% apgūts</h2><p>Pārskati savus rezultātus, dienas uzdevumu un statistiku savā profilā.</p></div><a class="btn primary" href="/profils">Atvērt manu profilu</a>`
      : `<div><h2>Gatavs sākt savā tempā?</h2><p>Visas nodarbības, eksāmeni un ${bezmaksasSim()} simulācijas ir bez maksas. <a href="/abonements">Kas ietilpst Pro?</a></p></div><a class="btn primary" href="/konts">Pieteikties vai izveidot kontu</a>`) +
    '</section>';
  dienasUzdevums($('#daily', root)!);
}

function dienasUzdevums(dc: HTMLElement): void {
  const s = store.get();
  const today = store.dayKey();
  const task = tasks.daily();
  dc.innerHTML =
    '<h2>Dienas uzdevums</h2>' +
    (s.daily[today]
      ? `<p class="ok">✓ Šodien atrisināts! Atgriezies rīt.</p><p class="muted">${esc(task.explain)}</p>`
      : `<p>${esc(task.q)}</p><div class="row" style="flex-wrap:nowrap"><input type="text" id="da" inputmode="decimal" aria-label="Atbilde" placeholder="Atbilde"><button class="btn primary" id="db">Pārbaudīt</button></div><div id="dm" class="mt"></div>`);
  const b = $<HTMLButtonElement>('#db', dc);
  if (!b) return;
  const da = $<HTMLInputElement>('#da', dc)!;
  const go = () => {
    const r = tasks.check(task, da.value);
    if (r.ok) {
      s.daily[today] = true;
      s.solved++;
      store.addXP(20, 'dienas uzdevums');
      return dienasUzdevums(dc);
    }
    $<HTMLElement>('#dm', dc)!.innerHTML = r.bad
      ? '<span class="muted">Ieraksti skaitli.</span>'
      : `<span class="no">Nav gluži.</span> <span class="muted">${esc(tasks.hint(task, r.x))}</span>`;
  };
  b.onclick = go;
  da.onkeydown = (e) => {
    if (e.key === 'Enter') go();
  };
}

/* ---------- Apvienotā profila lapa (Profils + Konts + Physix Pro + Sasniegumi) ---------- */
type ProfileTab = 'all' | 'profils' | 'konts' | 'pro' | 'sasniegumi';

function renderProfileHubView(root: HTMLElement, _params?: string[], initialSection?: ProfileTab): void {
  const loggedIn = isLoggedIn();
  if (!loggedIn) {
    store.visit(initialSection === 'pro' ? { route: 'abonements', title: 'Physix Pro' } : { route: 'konts', title: 'Konts' });
    root.innerHTML =
      '<div class="page-head"><h1>Konts un Physix Pro</h1><p>Piesakies vai izveido kontu, lai saglabātu savu profilu, progresu, sasniegumus un Physix Pro abonementu visās ierīcēs.</p></div>' +
      '<section id="sec-konts"></section>' +
      '<section id="sec-pro" class="mt2"></section>';

    const secKonts = $<HTMLElement>('#sec-konts', root)!;
    const secPro = $<HTMLElement>('#sec-pro', root)!;
    renderAccountView(secKonts, { embedded: true });
    renderPricingView(secPro, { embedded: true });

    secPro.addEventListener('click', (e) => {
      const link = (e.target as Element).closest('a[href="/konts"]');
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

  const days: [string, number][] = [];
  for (let k = 6; k >= 0; k--) {
    const d = new Date();
    d.setDate(d.getDate() - k);
    days.push([['Sv', 'P', 'O', 'T', 'C', 'Pk', 'S'][d.getDay()], s.xpLog[store.dayKey(d)] || 0]);
  }
  const mx = Math.max(20, ...days.map((d) => d[1]));
  const chart =
    '<svg viewBox="0 0 420 170" style="width:100%;max-width:560px">' +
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
          }" data-ptab="${key}">${esc(label)}</button>`,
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
    `<tr><td>Pabeigtās nodarbības</td><td><b>${s.kursi.length} / ${NODARBIBU_SKAITS}</b></td></tr>` +
    `<tr><td>Zvaigznes</td><td><b>${s.kursi.reduce((z, k) => z + zvaigznes(k), 0)} / ${NODARBIBU_SKAITS * 3}</b></td></tr>` +
    `<tr><td>Kroņi</td><td><b>${KURSI.filter(([id]) => kronis(id)).length} / ${KURSI.length}</b></td></tr>` +
    `<tr><td>Atrisinātie uzdevumi</td><td><b>${s.solved}</b></td></tr>` +
    `<tr><td>Sasniegumi</td><td><b>${s.ach.length} / ${achievements.length}</b></td></tr>` +
    `<tr><td>Labākais tests</td><td><b>${s.bestTest}%</b></td></tr></table></div></div>` +
    `<div class="card mt"><h2>XP pēdējās 7 dienās</h2>${chart}</div>` +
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
        return `<div class="card badge ${on ? '' : 'off'}"><div class="icon-lg">${icon(a.icon, 26)}</div><b>${esc(a.title)}</b><small>${esc(a.desc)}</small>${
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
    const link = (e.target as Element).closest('a[href="/konts"]');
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
      $<HTMLButtonElement>('#rs-yes', resetWrap)!.onclick = async () => {
        if (!(await dzestMakoni())) return;
        store.reset();
        iet('/');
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

/* ---------- Lielie skati ielādējas tikai, kad tos atver ---------- */
const ienak = (el: HTMLElement) => {
  if (!mazKustibas()) el.animate({ opacity: [0, 1], translate: ['0 14px', '0 0'] }, { duration: 320, easing: 'ease-out' });
};
let ieladesKarta = 0;
function lazy(ielade: () => Promise<ViewFn>): ViewFn {
  return (root, rest) => {
    const mana = ++ieladesKarta;
    let tirit: CleanupFn | void;
    root.innerHTML = '<p class="muted">Ielādē…</p>';
    void ielade().then((view) => {
      if (mana !== ieladesKarta) return; // lietotājs jau pārgāja uz citu lapu
      root.innerHTML = '';
      tirit = view(root, rest);
      ienak(root);
    });
    return () => {
      ieladesKarta++;
      tirit?.();
    };
  };
}
const renderKursiView = lazy(() => import('./kursi').then((m) => m.renderKursiView));
const renderEksameniView = lazy(() => import('./eksameni').then((m) => m.renderEksameniView));
const renderAdminView = lazy(() => import('./admin').then((m) => m.renderAdminView));
const renderPiezimesView = lazy(() => import('./piezimes').then((m) => m.renderPiezimesView));
const renderFormulasView = lazy(() => import('./formulas').then((m) => m.renderFormulasView));

function renderNotFound(root: HTMLElement): void {
  document.title = 'Lapa nav atrasta – Physix';
  root.innerHTML =
    '<div class="page-head"><h1>Lapa nav atrasta</h1><p>Šāda lapa neeksistē vai ir pārvietota.</p></div>' +
    '<div class="row"><a class="btn primary" href="/kurss">Uz nodarbībām</a><a class="btn" href="/">Uz sākumu</a></div>';
}

const routes: Record<string, ViewFn> = {
  sakums: renderStartView,
  temas: renderKursiView,
  kurss: renderKursiView,
  tema: renderLessonView,
  simulacijas: renderSimsView,
  formulas: renderFormulasView,
  piezimes: renderPiezimesView,
  uzdevumi: renderEksameniView,
  eksameni: renderEksameniView,
  skolotajs: renderKursiView,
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
  const parts = location.pathname.replace(/^\/|\/$/g, '').split('/').map(decodeURIComponent);
  const name = parts[0] || 'sakums';
  const viewFn = name === 'admin' && (!isLoggedIn() || !isAdmin()) ? renderStartView : routes[name] || renderNotFound;
  document.title = '';
  $<HTMLLinkElement>('link[rel="canonical"]')!.href = location.origin + location.pathname;

  document.body.classList.toggle('is-start-page', viewFn === renderStartView);
  syncAdminNav();

  $$<HTMLAnchorElement>('#nav a').forEach((a) => {
    const active =
      a.dataset.route === name ||
      ((name === 'tema' || name === 'temas') && a.dataset.route === 'kurss') ||
      ((name === 'abonements' || name === 'konts' || name === 'sasniegumi') && a.dataset.route === 'profils');
    a.classList.toggle('active', active);
    if (active) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });

  const root = $('#view')!;
  root.innerHTML = '';
  const c = viewFn(root, parts.slice(1));
  if (typeof c === 'function') cleanup = c;
  ienak(root);
  const virsraksts = viewFn !== renderStartView && $('h1', root)?.textContent;
  document.title ||= virsraksts ? `${virsraksts} – Physix` : 'Physix – fizikas mācību platforma';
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

  // vecās #/ saites (grāmatzīmes, e-pasti) pārvērš par parastiem URL
  if (location.hash.startsWith('#/')) history.replaceState(null, '', location.hash.slice(1));
  window.addEventListener('popstate', route);
  document.addEventListener('click', (e) => {
    if ((e.target as Element).closest?.('[data-skana]')) {
      s.klusums = !s.klusums;
      store.save();
      renderSidebarCard();
      const hudPoga = $('.hud [data-skana]');
      if (hudPoga) hudPoga.outerHTML = skanasPoga('icon-btn');
      return;
    }
    const a = (e.target as Element).closest?.('a');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const h = a.getAttribute('href');
    if (!h?.startsWith('/') || h.startsWith('//') || h.startsWith('/api/') || a.target || a.hasAttribute('download')) return;
    e.preventDefault();
    if (h !== location.pathname) iet(h);
    else closeMenu();
  });
  route();
  initCookieBanner();
  initAccountSyncBackground();
}
