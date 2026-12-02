import { $, esc, refreshSide, toast } from '../core/store';
import type { SimDef, TopicDef } from '../types';

const DEMO_KEY = 'fizikalv:pro_demo';

let supabasePremium = false;
let accountLoggedIn = false;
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

export function setPaywallAccountState(opts: { loggedIn: boolean; email?: string; premium?: boolean }): void {
  accountLoggedIn = opts.loggedIn;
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
    'Pilna piekļuve visām mācību tēmām un soļiem (t.sk. „Ideāla gāze”)',
    'Visas 9 interaktīvās fizikas simulācijas ar tiešsaistes formulām',
    'Vidējie un grūtie testi ar kļūdu analīzi',
    'Progresa saglabāšana mākonī visās ierīcēs',
  ];

  return (
    '<div class="paywall-box center">' +
    '<div class="icon-lg">🔒</div>' +
    `<span class="tag pro">FizikaLV Pro</span>` +
    `<h2 style="margin-top:10px">${esc(opts.title)}</h2>` +
    `<p class="muted" style="max-width:520px;margin:0 auto 14px">${esc(opts.subtitle)}</p>` +
    (opts.preview ? `<div class="formula" style="margin-bottom:14px">${esc(opts.preview)}</div>` : '') +
    `<ul class="paywall-list">${features.map((f) => `<li>✔ ${esc(f)}</li>`).join('')}</ul>` +
    '<div class="row mt" style="justify-content:center">' +
    '<a class="btn primary" href="#/abonements">💎 Atbloķēt ar FizikaLV Pro</a>' +
    (accountLoggedIn ? '' : '<a class="btn" href="#/konts">🔐 Pieteikties kontā</a>') +
    '</div></div>'
  );
}

export function renderPricingView(root: HTMLElement): void {
  const pro = isPro();
  const demo = isDemoPro();
  const monthlyLink = (import.meta as any).env?.VITE_STRIPE_LINK_MONTHLY as string | undefined;
  const yearlyLink = (import.meta as any).env?.VITE_STRIPE_LINK_YEARLY as string | undefined;

  const proBadge = supabasePremium
    ? '<span class="tag good">✔ Aktīvs mākoņa abonements</span>'
    : demo
      ? '<span class="tag good">✔ Aktīvs testa Pro režīms</span>'
      : '<span class="tag">Bezmaksas plāns</span>';

  root.innerHTML =
    '<div class="page-head"><h1>💎 FizikaLV Pro</h1><p>Atbloķē visas nodarbības, simulācijas un padziļinātos testus, lai apgūtu fiziku ātrāk un ar prieku.</p></div>' +
    `<div class="card glow row between"><div><div style="margin-bottom:6px">${proBadge}</div>` +
    `<h2 style="margin:0">${pro ? 'Tev ir pilna piekļuve visam saturam!' : 'Izvēlies sev ērtāko plānu'}</h2>` +
    `<p class="muted" style="margin:4px 0 0">${
      accountLoggedIn
        ? `Pieteicies kā <b>${esc(accountEmail)}</b>.`
        : 'Piesakies kontā, lai abonements sinhronizētos visās tavās ierīcēs.'
    }</p></div>` +
    `<div class="row">${
      demo
        ? '<button class="btn sm danger" id="demo-off">Izslēgt testa Pro</button>'
        : !pro
          ? '<button class="btn sm" id="demo-on">🧪 Izmēģināt testa Pro</button>'
          : ''
    }${accountLoggedIn ? '' : '<a class="btn sm" href="#/konts">🔐 Konts</a>'}</div></div>` +
    '<div class="grid cols-2 mt2">' +
    '<div class="card plan-card">' +
    '<span class="tag">Elastīgs</span>' +
    '<h2 style="margin-top:10px">Mēneša plāns</h2>' +
    '<div class="plan-price">4,99 € <small>/ mēnesī</small></div>' +
    '<p class="muted">Piemērots ātrai sagatavošanai kontroldarbam vai eksāmenam.</p>' +
    '<ul class="paywall-list"><li>✔ Visas tēmas un interaktīvie soļi</li><li>✔ Visas 9 fizikas simulācijas</li><li>✔ Vidējie un grūtie testi</li><li>✔ Atceļams jebkurā brīdī</li></ul>' +
    `<div class="mt"><button class="btn primary" style="width:100%" id="sub-month">${
      pro ? '✔ Plāns aktīvs' : 'Izvēlēties mēneša plānu'
    }</button></div></div>` +
    '<div class="card glow plan-card featured">' +
    '<span class="tag good">Ietaupi 50%</span>' +
    '<h2 style="margin-top:10px">Mācību gada plāns</h2>' +
    '<div class="plan-price">29,99 € <small>/ gadā</small></div>' +
    '<p class="muted">Pilna piekļuve visam mācību gadam — tikai ~2,50 € mēnesī.</p>' +
    '<ul class="paywall-list"><li>✔ Viss, kas iekļauts mēneša plānā</li><li>✔ Jaunās tēmas uzreiz pēc iznākšanas</li><li>✔ Progresa sinhronizācija mākonī</li><li>✔ Labākā vērtība skolēniem</li></ul>' +
    `<div class="mt"><button class="btn primary" style="width:100%" id="sub-year">${
      pro ? '✔ Plāns aktīvs' : 'Izvēlēties gada plānu'
    }</button></div></div></div>` +
    '<div id="checkout-msg" class="mt"></div>' +
    '<div class="card mt2"><h2>Plānu salīdzinājums</h2>' +
    '<table><tr><th>Iespēja</th><th>Bezmaksas</th><th>FizikaLV Pro</th></tr>' +
    '<tr><td>1. tēma „Ko māca fizika?”</td><td>✔ Pilnībā</td><td>✔ Pilnībā</td></tr>' +
    '<tr><td>2. tēma „Ideāla gāze” un jaunās tēmas</td><td>2 ievadsoļi</td><td>✔ Visi soļi</td></tr>' +
    '<tr><td>Interaktīvās simulācijas</td><td>3 pamata</td><td>✔ Visas 9</td></tr>' +
    '<tr><td>Testu grūtības pakāpes</td><td>Viegla</td><td>✔ Viegla, Vidēja, Grūta</td></tr>' +
    '<tr><td>Formulu kalkulators un skolotājs</td><td>✔ Iekļauts</td><td>✔ Iekļauts</td></tr></table></div>';

  const msg = $<HTMLElement>('#checkout-msg', root)!;

  function handleCheckout(plan: 'monthly' | 'yearly'): void {
    if (pro) {
      toast('FizikaLV Pro jau ir aktīvs!', 'good');
      return;
    }
    const url = plan === 'monthly' ? monthlyLink : yearlyLink;
    if (url && /^https?:\/\//.test(url)) {
      window.location.href = url;
      return;
    }
    msg.innerHTML =
      '<div class="card glow">' +
      '<h3>💳 Maksājuma pieslēgšana</h3>' +
      '<p class="muted">Lai pieņemtu īstus maksājumus, pievieno Stripe Payment Link adreses vides mainīgajos ' +
      '(<code>VITE_STRIPE_LINK_MONTHLY</code> un <code>VITE_STRIPE_LINK_YEARLY</code>) un pieslēdz Stripe webhook Supabase tabulai <code>public.profili</code>.</p>' +
      '<div class="row mt"><button class="btn primary" id="activate-demo">🧪 Aktivizēt testa Pro piekļuvi tagad</button>' +
      (accountLoggedIn ? '' : '<a class="btn" href="#/konts">🔐 Pieteikties kontā</a>') +
      '</div></div>';
    $<HTMLButtonElement>('#activate-demo', msg)!.onclick = () => {
      writeDemoPro(true);
      refreshSide();
      toast('💎 Testa FizikaLV Pro aktivizēts!', 'good');
      renderPricingView(root);
    };
  }

  $<HTMLButtonElement>('#sub-month', root)!.onclick = () => handleCheckout('monthly');
  $<HTMLButtonElement>('#sub-year', root)!.onclick = () => handleCheckout('yearly');

  const demoOnBtn = $<HTMLButtonElement>('#demo-on', root);
  if (demoOnBtn) {
    demoOnBtn.onclick = () => {
      writeDemoPro(true);
      refreshSide();
      toast('💎 Testa FizikaLV Pro aktivizēts!', 'good');
      renderPricingView(root);
    };
  }

  const demoOffBtn = $<HTMLButtonElement>('#demo-off', root);
  if (demoOffBtn) {
    demoOffBtn.onclick = () => {
      writeDemoPro(false);
      refreshSide();
      toast('Atgriezts uz bezmaksas plānu');
      renderPricingView(root);
    };
  }
}
