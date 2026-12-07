import { icon } from '../core/icons';
import { $, esc, refreshSide, toast } from '../core/store';
import type { SimDef, TopicDef } from '../types';
import { refreshPremiumStatus } from './account';

const DEFAULT_PURCHASE_URL = 'https://jalatvia.lv/katalogs/physix';

let supabasePremium = false;
let accountPremiumUntil: string | null = null;
let accountLoggedIn = false;
let accountEmail = '';

export function setPaywallAccountState(opts: {
  loggedIn: boolean;
  userId?: string;
  email?: string;
  premium?: boolean;
  premiumUntil?: string | null;
}): boolean {
  const prevPro = supabasePremium;
  accountLoggedIn = opts.loggedIn;
  accountEmail = opts.email || '';
  if (!opts.loggedIn) {
    supabasePremium = false;
    accountPremiumUntil = null;
  } else {
    if (typeof opts.premium === 'boolean') {
      supabasePremium = opts.premium;
    }
    if (opts.premiumUntil !== undefined) {
      accountPremiumUntil = opts.premiumUntil;
    }
  }
  refreshSide();
  return prevPro !== supabasePremium;
}

export function isPro(): boolean {
  return supabasePremium;
}

export function isStepLocked(topic: TopicDef, stepIdx: number): boolean {
  if (isPro()) return false;
  if (!topic.freeSteps) return false;
  return !topic.freeSteps.includes(stepIdx);
}

export function isSimLocked(sim: SimDef<any>): boolean {
  if (isPro()) return false;
  return !sim.free;
}

export function isDiffLocked(diffKey: string): boolean {
  if (isPro()) return false;
  return diffKey !== 'easy';
}

export function renderPaywallGate(opts: {
  title: string;
  subtitle: string;
  preview?: string;
}): string {
  const features = [
    'Pilna piekļuve visām 10 mācību tēmām un soļiem',
    'Visas 9 interaktīvās fizikas simulācijas ar tiešsaistes formulām',
    'Vidējie un grūtie testi ar kļūdu analīzi',
    'Progresa saglabāšana mākonī visās ierīcēs',
  ];

  return (
    '<div class="paywall-box center">' +
    `<div class="icon-lg">${icon('lock', 28)}</div>` +
    `<span class="tag pro">Physix Pro</span>` +
    `<h2 style="margin-top:10px">${esc(opts.title)}</h2>` +
    `<p class="muted" style="max-width:520px;margin:0 auto 14px">${esc(opts.subtitle)}</p>` +
    (opts.preview ? `<div class="formula" style="margin-bottom:14px">${esc(opts.preview)}</div>` : '') +
    `<ul class="paywall-list">${features.map((f) => `<li>✓ ${esc(f)}</li>`).join('')}</ul>` +
    '<div class="row mt" style="justify-content:center">' +
    `<a class="btn primary" href="#/abonements">${icon('diamond', 16)} Atbloķēt ar Physix Pro</a>` +
    (accountLoggedIn ? '' : `<a class="btn" href="#/konts">${icon('user', 16)} Pieteikties kontā</a>`) +
    '</div></div>'
  );
}

function getPurchaseUrl(): string {
  const raw = ((import.meta as any).env?.VITE_PURCHASE_URL as string | undefined) || DEFAULT_PURCHASE_URL;
  return /^https?:\/\//i.test(raw) ? raw : DEFAULT_PURCHASE_URL;
}

export function renderPricingView(root: HTMLElement, opts?: { embedded?: boolean }): void {
  const pro = isPro();
  const purchaseUrl = getPurchaseUrl();

  const untilFormatted = accountPremiumUntil
    ? new Date(accountPremiumUntil).toLocaleDateString('lv-LV', { day: '2-digit', month: '2-digit', year: 'numeric' })
    : '';

  const proBadge = supabasePremium
    ? `<span class="tag good">✓ Aktīvs mākoņa abonements${untilFormatted ? ` līdz ${esc(untilFormatted)}` : ''}</span>`
    : '<span class="tag">Bezmaksas plāns</span>';

  const headHtml = opts?.embedded
    ? '<h2 style="margin-bottom:6px">Physix Pro</h2><p class="muted" style="margin-bottom:14px">Atbloķē visas nodarbības, simulācijas un padziļinātos testus, lai apgūtu fiziku ātrāk un ar prieku.</p>'
    : '<div class="page-head"><h1>Physix Pro</h1><p>Atbloķē visas nodarbības, simulācijas un padziļinātos testus, lai apgūtu fiziku ātrāk un ar prieku.</p></div>';

  root.innerHTML =
    headHtml +
    `<div class="card glow row between"><div><div style="margin-bottom:6px">${proBadge}</div>` +
    `<h2 style="margin:0">${pro ? 'Tev ir pilna piekļuve visam saturam!' : 'Izvēlies sev ērtāko plānu'}</h2>` +
    `<p class="muted" style="margin:4px 0 0">${
      accountLoggedIn
        ? `Pieteicies kā <b>${esc(accountEmail)}</b>.`
        : 'Vispirms piesakies kontā, lai pēc apmaksas Pro piekļuve uzreiz piesaistītos tavam kontam.'
    }</p></div>` +
    `<div class="row">${
      accountLoggedIn && !supabasePremium
        ? `<button class="btn sm" id="refresh-sub">${icon('refresh', 14)} Pārbaudīt statusu</button>`
        : ''
    }${accountLoggedIn ? '' : `<a class="btn sm primary" href="#/konts">${icon('user', 14)} Pieteikties kontā</a>`}</div></div>` +
    '<div class="grid cols-2 mt2">' +
    '<div class="card plan-card">' +
    '<span class="tag">Elastīgs</span>' +
    '<h2 style="margin-top:10px">Mēneša plāns</h2>' +
    '<div class="plan-price">4,99 € <small>/ mēnesī</small></div>' +
    '<p class="muted">Piemērots ātrai sagatavošanai kontroldarbam vai eksāmenam.</p>' +
    '<ul class="paywall-list"><li>✓ Visas tēmas un interaktīvie soļi</li><li>✓ Visas 9 fizikas simulācijas</li><li>✓ Vidējie un grūtie testi</li><li>✓ Atceļams jebkurā brīdī</li></ul>' +
    `<div class="mt"><button class="btn primary" style="width:100%" id="sub-month">${
      supabasePremium ? '✓ Plāns aktīvs' : 'Izvēlēties mēneša plānu'
    }</button></div></div>` +
    '<div class="card glow plan-card featured">' +
    '<span class="tag good">Ietaupi 50%</span>' +
    '<h2 style="margin-top:10px">Mācību gada plāns</h2>' +
    '<div class="plan-price">29,99 € <small>/ gadā</small></div>' +
    '<p class="muted">Pilna piekļuve visam mācību gadam — tikai ~2,50 € mēnesī.</p>' +
    '<ul class="paywall-list"><li>✓ Viss, kas iekļauts mēneša plānu</li><li>✓ Jaunās tēmas uzreiz pēc iznākšanas</li><li>✓ Progresa sinhronizācija mākonī</li><li>✓ Labākā vērtība skolēniem</li></ul>' +
    `<div class="mt"><button class="btn primary" style="width:100%" id="sub-year">${
      supabasePremium ? '✓ Plāns aktīvs' : 'Izvēlēties gada plānu'
    }</button></div></div></div>` +
    '<div id="checkout-msg" class="mt"></div>' +
    '<div class="card mt2"><h2>Plānu salīdzinājums</h2>' +
    '<table><tr><th>Iespēja</th><th>Bezmaksas</th><th>Physix Pro</th></tr>' +
    '<tr><td>1. tēma „Ko māca fizika?”</td><td>✓ Pilnībā</td><td>✓ Pilnībā</td></tr>' +
    '<tr><td>2.–10. tēma (gāze, mehānika, elektrība u.c.)</td><td>1–2 ievadsoļi</td><td>✓ Visi soļi</td></tr>' +
    '<tr><td>Interaktīvās simulācijas</td><td>4 pamata</td><td>✓ Visas 9</td></tr>' +
    '<tr><td>Testu grūtības pakāpes</td><td>Viegla</td><td>✓ Viegla, Vidēja, Grūta</td></tr>' +
    '<tr><td>Simulāciju kalkulators un skolotājs</td><td>✓ Iekļauts</td><td>✓ Iekļauts</td></tr></table></div>' +
    '<p class="muted center mt" style="font-size:.84rem">Visas cenas norādītas EUR. Atceļams jebkurā brīdī. Iegādājoties <b>Physix Pro</b>, piemērojami <a href="#/noteikumi">lietošanas noteikumi</a> (t.sk. ES 14 dienu atteikuma tiesību nosacījumi digitālajam saturam), <a href="#/privatums">privātuma politika</a> un <a href="#/sikdatnes">sīkdatņu politika</a>.</p>';

  const msg = $<HTMLElement>('#checkout-msg', root)!;

  function handleCheckout(plan: 'monthly' | 'yearly'): void {
    if (supabasePremium) {
      toast('Physix Pro jau ir aktīvs tavā kontā!', 'good');
      return;
    }
    const planLabel = plan === 'monthly' ? 'Mēneša plāns (4,99 €/mēn)' : 'Mācību gada plāns (29,99 €/gadā)';

    if (!accountLoggedIn) {
      msg.innerHTML =
        '<div class="card glow">' +
        '<h3>Vispirms piesakies kontā</h3>' +
        '<p class="muted">Lai pēc pirkuma JA Latvia katalogā Physix Pro tiktu aktivizēts tavā kontā, vispirms piesakies vai izveido kontu. ' +
        'Vari arī doties uz katalogu uzreiz un pirkumā norādīt to pašu e-pastu, ar kuru reģistrēsies.</p>' +
        `<div class="row mt"><a class="btn primary" href="#/konts">${icon('user', 16)} Pieteikties kontā</a>` +
        `<a class="btn" href="${esc(purchaseUrl)}" target="_blank" rel="noopener noreferrer">Pirkt JA Latvia katalogā (${esc(planLabel)}) →</a>` +
        '</div></div>';
      msg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }

    msg.innerHTML =
      '<div class="card glow">' +
      `<h3>Pirkums: ${esc(planLabel)}</h3>` +
      `<p class="muted">Abonementa iegāde notiek JA Latvia katalogā (<code>jalatvia.lv/katalogs/physix</code>). Pirkuma brīdī norādi savu konta e-pastu (<b>${esc(accountEmail)}</b>) — pēc pasūtījuma apstiprināšanas Pro piekļuve tiks aktivizēta, un šeit varēsi nospiest „Pārbaudīt statusu”.</p>` +
      `<div class="row mt"><a class="btn primary" href="${esc(purchaseUrl)}" target="_blank" rel="noopener noreferrer">Atvērt JA Latvia katalogu →</a></div>` +
      '</div>';

    try {
      if (window.top && window.top !== window) {
        window.top.location.href = purchaseUrl;
      } else {
        window.location.href = purchaseUrl;
      }
    } catch {
      // Fallback link is already rendered inside #checkout-msg
    }
  }

  $<HTMLButtonElement>('#sub-month', root)!.onclick = () => handleCheckout('monthly');
  $<HTMLButtonElement>('#sub-year', root)!.onclick = () => handleCheckout('yearly');

  const refreshBtn = $<HTMLButtonElement>('#refresh-sub', root);
  if (refreshBtn) {
    refreshBtn.onclick = async () => {
      refreshBtn.disabled = true;
      refreshBtn.textContent = 'Pārbauda…';
      const active = await refreshPremiumStatus();
      if (active) {
        toast('Physix Pro ir aktīvs!', 'good');
      } else {
        toast('Abonements vēl nav aktīvs. Ja tikko samaksāji, uzgaidi pāris sekundes un mēģini vēlreiz.');
      }
      renderPricingView(root, opts);
    };
  }
}
