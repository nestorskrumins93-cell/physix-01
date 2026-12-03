import { $, esc, refreshSide, toast } from '../core/store';
import type { SimDef, TopicDef } from '../types';
import { refreshPremiumStatus } from './account';

const DEMO_KEY = 'fizikalv:pro_demo';
const DEFAULT_MONTHLY_LINK = 'https://buy.stripe.com/dRm8wO8700ueefi5KifMA02';
const DEFAULT_YEARLY_LINK = 'https://buy.stripe.com/aFa8wO1IC3Gq4EIdcKfMA03';

let supabasePremium = false;
let accountLoggedIn = false;
let accountUserId = '';
let accountEmail = '';

function readDemoPro(): boolean {
  try {
    return localStorage.getItem(DEMO_KEY) === '1';
  } catch {
    return false;
  }
}

function writeDemoPro(on: boolean): void {
  try {
    if (on) localStorage.setItem(DEMO_KEY, '1');
    else localStorage.removeItem(DEMO_KEY);
  } catch {
    // ignore storage errors
  }
}

export function setPaywallAccountState(opts: {
  loggedIn: boolean;
  userId?: string;
  email?: string;
  premium?: boolean;
}): void {
  accountLoggedIn = opts.loggedIn;
  accountUserId = opts.userId || '';
  accountEmail = opts.email || '';
  supabasePremium = !!opts.premium;
  refreshSide();
}

export function isPro(): boolean {
  return supabasePremium || readDemoPro();
}

export function isDemoPro(): boolean {
  return !supabasePremium && readDemoPro();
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
    '<div class="icon-lg">🔒</div>' +
    `<span class="tag pro">Physix Pro</span>` +
    `<h2 style="margin-top:10px">${esc(opts.title)}</h2>` +
    `<p class="muted" style="max-width:520px;margin:0 auto 14px">${esc(opts.subtitle)}</p>` +
    (opts.preview ? `<div class="formula" style="margin-bottom:14px">${esc(opts.preview)}</div>` : '') +
    `<ul class="paywall-list">${features.map((f) => `<li>✔ ${esc(f)}</li>`).join('')}</ul>` +
    '<div class="row mt" style="justify-content:center">' +
    '<a class="btn primary" href="#/abonements">💎 Atbloķēt ar Physix Pro</a>' +
    (accountLoggedIn ? '' : '<a class="btn" href="#/konts">🔐 Pieteikties kontā</a>') +
    '</div></div>'
  );
}

function buildCheckoutUrl(baseUrl: string): string {
  try {
    const url = new URL(baseUrl);
    if (accountUserId) url.searchParams.set('client_reference_id', accountUserId);
    if (accountEmail) url.searchParams.set('prefilled_email', accountEmail);
    return url.toString();
  } catch {
    return baseUrl;
  }
}

export function renderPricingView(root: HTMLElement, opts?: { embedded?: boolean }): void {
  const pro = isPro();
  const demo = isDemoPro();
  const monthlyLink = ((import.meta as any).env?.VITE_STRIPE_LINK_MONTHLY as string | undefined) || DEFAULT_MONTHLY_LINK;
  const yearlyLink = ((import.meta as any).env?.VITE_STRIPE_LINK_YEARLY as string | undefined) || DEFAULT_YEARLY_LINK;

  const proBadge = supabasePremium
    ? '<span class="tag good">✔ Aktīvs mākoņa abonements</span>'
    : demo
      ? '<span class="tag good">✔ Aktīvs testa Pro režīms</span>'
      : '<span class="tag">Bezmaksas plāns</span>';

  const headHtml = opts?.embedded
    ? '<h2 style="margin-bottom:6px">💎 Physix Pro</h2><p class="muted" style="margin-bottom:14px">Atbloķē visas nodarbības, simulācijas un padziļinātos testus, lai apgūtu fiziku ātrāk un ar prieku.</p>'
    : '<div class="page-head"><h1>💎 Physix Pro</h1><p>Atbloķē visas nodarbības, simulācijas un padziļinātos testus, lai apgūtu fiziku ātrāk un ar prieku.</p></div>';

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
        ? '<button class="btn sm" id="refresh-sub">🔄 Pārbaudīt statusu</button>'
        : ''
    }${
      demo
        ? '<button class="btn sm danger" id="demo-off">Izslēgt testa Pro</button>'
        : !pro
          ? '<button class="btn sm" id="demo-on">🧪 Testa Pro</button>'
          : ''
    }${accountLoggedIn ? '' : '<a class="btn sm primary" href="#/konts">🔐 Pieteikties kontā</a>'}</div></div>` +
    '<div class="grid cols-2 mt2">' +
    '<div class="card plan-card">' +
    '<span class="tag">Elastīgs</span>' +
    '<h2 style="margin-top:10px">Mēneša plāns</h2>' +
    '<div class="plan-price">4,99 € <small>/ mēnesī</small></div>' +
    '<p class="muted">Piemērots ātrai sagatavošanai kontroldarbam vai eksāmenam.</p>' +
    '<ul class="paywall-list"><li>✔ Visas tēmas un interaktīvie soļi</li><li>✔ Visas 9 fizikas simulācijas</li><li>✔ Vidējie un grūtie testi</li><li>✔ Atceļams jebkurā brīdī</li></ul>' +
    `<div class="mt"><button class="btn primary" style="width:100%" id="sub-month">${
      supabasePremium ? '✔ Plāns aktīvs' : 'Izvēlēties mēneša plānu'
    }</button></div></div>` +
    '<div class="card glow plan-card featured">' +
    '<span class="tag good">Ietaupi 50%</span>' +
    '<h2 style="margin-top:10px">Mācību gada plāns</h2>' +
    '<div class="plan-price">29,99 € <small>/ gadā</small></div>' +
    '<p class="muted">Pilna piekļuve visam mācību gadam — tikai ~2,50 € mēnesī.</p>' +
    '<ul class="paywall-list"><li>✔ Viss, kas iekļauts mēneša plānā</li><li>✔ Jaunās tēmas uzreiz pēc iznākšanas</li><li>✔ Progresa sinhronizācija mākonī</li><li>✔ Labākā vērtība skolēniem</li></ul>' +
    `<div class="mt"><button class="btn primary" style="width:100%" id="sub-year">${
      supabasePremium ? '✔ Plāns aktīvs' : 'Izvēlēties gada plānu'
    }</button></div></div></div>` +
    '<div id="checkout-msg" class="mt"></div>' +
    '<div class="card mt2"><h2>Plānu salīdzinājums</h2>' +
    '<table><tr><th>Iespēja</th><th>Bezmaksas</th><th>Physix Pro</th></tr>' +
    '<tr><td>1. tēma „Ko māca fizika?”</td><td>✔ Pilnībā</td><td>✔ Pilnībā</td></tr>' +
    '<tr><td>2.–10. tēma (gāze, mehānika, elektrība u.c.)</td><td>1–2 ievadsoļi</td><td>✔ Visi soļi</td></tr>' +
    '<tr><td>Interaktīvās simulācijas</td><td>3 pamata</td><td>✔ Visas 9</td></tr>' +
    '<tr><td>Testu grūtības pakāpes</td><td>Viegla</td><td>✔ Viegla, Vidēja, Grūta</td></tr>' +
    '<tr><td>Simulāciju kalkulators un skolotājs</td><td>✔ Iekļauts</td><td>✔ Iekļauts</td></tr></table></div>';

  const msg = $<HTMLElement>('#checkout-msg', root)!;

  function handleCheckout(plan: 'monthly' | 'yearly'): void {
    if (supabasePremium) {
      toast('Physix Pro jau ir aktīvs tavā kontā!', 'good');
      return;
    }
    const baseUrl = plan === 'monthly' ? monthlyLink : yearlyLink;
    const checkoutUrl = buildCheckoutUrl(baseUrl);
    const planLabel = plan === 'monthly' ? 'Mēneša plāns (4,99 €/mēn)' : 'Mācību gada plāns (29,99 €/gadā)';

    if (!accountLoggedIn) {
      msg.innerHTML =
        '<div class="card glow">' +
        '<h3>🔐 Vispirms piesakies kontā</h3>' +
        '<p class="muted">Lai pēc Stripe apmaksas Physix Pro automātiski ieslēgtos tavā kontā visās ierīcēs, vispirms piesakies vai izveido kontu. ' +
        'Vari arī doties uz apmaksu uzreiz un izmantot to pašu e-pastu, ar kuru reģistrēsies.</p>' +
        '<div class="row mt"><a class="btn primary" href="#/konts">🔐 Pieteikties kontā</a>' +
        `<a class="btn" href="${esc(checkoutUrl)}" target="_blank" rel="noopener noreferrer">Turpināt uz Stripe (${esc(planLabel)}) →</a>` +
        '</div></div>';
      msg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }

    msg.innerHTML =
      '<div class="card glow">' +
      `<h3>💳 Apmaksa: ${esc(planLabel)}</h3>` +
      `<p class="muted">Tavs konts (<b>${esc(accountEmail)}</b>) tiks automātiski aktivizēts uzreiz pēc apmaksas apstiprināšanas. Pēc maksājuma atgriezies šeit un nospied „Pārbaudīt statusu”.</p>` +
      `<div class="row mt"><a class="btn primary" href="${esc(checkoutUrl)}" target="_blank" rel="noopener noreferrer">Atvērt Stripe apmaksu →</a></div>` +
      '</div>';

    try {
      if (window.top && window.top !== window) {
        window.top.location.href = checkoutUrl;
      } else {
        window.location.href = checkoutUrl;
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
        toast('💎 Physix Pro ir aktīvs!', 'good');
      } else {
        toast('Abonements vēl nav aktīvs. Ja tikko samaksāji, uzgaidi pāris sekundes un mēģini vēlreiz.');
      }
      renderPricingView(root, opts);
    };
  }

  const demoOnBtn = $<HTMLButtonElement>('#demo-on', root);
  if (demoOnBtn) {
    demoOnBtn.onclick = () => {
      writeDemoPro(true);
      refreshSide();
      toast('💎 Testa Physix Pro aktivizēts!', 'good');
      renderPricingView(root, opts);
    };
  }

  const demoOffBtn = $<HTMLButtonElement>('#demo-off', root);
  if (demoOffBtn) {
    demoOffBtn.onclick = () => {
      writeDemoPro(false);
      refreshSide();
      toast('Atgriezts uz bezmaksas plānu');
      renderPricingView(root, opts);
    };
  }
}
