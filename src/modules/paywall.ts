import { icon } from '../core/icons';
import { $, esc, refreshSide, toast } from '../core/store';
import type { SimDef, TopicDef } from '../types';
import { refreshPremiumStatus } from './account';
import { CONTACT_EMAIL } from './legal';
import { KURSI, NODARBIBU_SKAITS } from '../data/kursi-saraksts';
import { BEZMAKSAS_SIM, PRO_SIM, SIM_SKAITS } from '../data/simulacijas-saraksts';

const DEFAULT_PURCHASE_URL = 'https://jalatvia.lv/katalogs/physix';

let pro = false;
let accountPremiumUntil: string | null = null;
let accountLoggedIn = false;
let accountEmail = '';

/** Atgriež true, ja mainījies Pro statuss; bez premium/premiumUntil paliek iepriekšējie. */
export function setPaywallAccountState(opts: { email?: string; premium?: boolean; premiumUntil?: string | null } | null): boolean {
  const bija = pro;
  accountLoggedIn = !!opts;
  accountEmail = opts?.email || '';
  if (!opts) {
    pro = false;
    accountPremiumUntil = null;
  } else {
    pro = opts.premium ?? pro;
    if (opts.premiumUntil !== undefined) accountPremiumUntil = opts.premiumUntil;
  }
  refreshSide();
  return bija !== pro;
}

// shortcut: Pro pārbauda tikai pārlūkā, un risinājumi ir publiskajā kodā; pārcelt uz serveri, ja to sāk apiet
export const isPro = (): boolean => pro;

export function isStepLocked(topic: TopicDef, stepIdx: number): boolean {
  return !pro && !!topic.freeSteps && !topic.freeSteps.includes(stepIdx);
}

export function isSimLocked(sim: SimDef<any>): boolean {
  return !pro && sim.id in PRO_SIM;
}

export function renderPaywallGate(opts: {
  title: string;
  subtitle: string;
  preview?: string;
}): string {
  const features = [
    'Risinājumi soli pa solim eksāmenu aprēķinu uzdevumiem',
    'Līdzīgi uzdevumi ar jauniem skaitļiem, cik reižu vajag',
    'Treniņš, kas sākas ar taviem vājākajiem eksāmenu tematiem',
    `Visas ${SIM_SKAITS} simulācijas (bez maksas – ${BEZMAKSAS_SIM})`,
  ];

  return (
    '<div class="paywall-box center">' +
    `<div class="icon-lg">${icon('locked', 28)}</div>` +
    `<span class="tag pro">Physix Pro</span>` +
    `<h2 style="margin-top:10px">${esc(opts.title)}</h2>` +
    `<p class="muted" style="max-width:520px;margin:0 auto 14px">${esc(opts.subtitle)}</p>` +
    (opts.preview ? `<div class="formula" style="margin-bottom:14px">${esc(opts.preview)}</div>` : '') +
    `<ul class="paywall-list">${features.map((f) => `<li>✓ ${esc(f)}</li>`).join('')}</ul>` +
    '<div class="row mt" style="justify-content:center">' +
    `<a class="btn primary" href="/abonements">${icon('certificate', 16)} Atbloķēt ar Physix Pro</a>` +
    (accountLoggedIn ? '' : `<a class="btn" href="/konts">${icon('profile', 16)} Pieteikties kontā</a>`) +
    '</div></div>'
  );
}

function getPurchaseUrl(): string {
  const raw: string = import.meta.env.VITE_PURCHASE_URL || DEFAULT_PURCHASE_URL;
  return /^https?:\/\//i.test(raw) ? raw : DEFAULT_PURCHASE_URL;
}

export function renderPricingView(root: HTMLElement): void {
  const purchaseUrl = getPurchaseUrl();

  const untilFormatted = accountPremiumUntil
    ? new Date(accountPremiumUntil).toLocaleDateString('lv-LV', { day: '2-digit', month: '2-digit', year: 'numeric' })
    : '';

  const proBadge = pro
    ? `<span class="tag good">✓ Aktīvs mākoņa abonements${untilFormatted ? ` līdz ${esc(untilFormatted)}` : ''}</span>`
    : '<span class="tag">Bezmaksas plāns</span>';

  const saturs = `<li>✓ Risinājumi, līdzīgi uzdevumi un treniņš</li><li>✓ Visas ${SIM_SKAITS} simulācijas</li>`;

  root.innerHTML =
    '<h2 style="margin-bottom:6px">Physix Pro: sagatavojies labākai atzīmei</h2><p class="muted" style="margin-bottom:14px">Saproti savas kļūdas un pirms kontroldarba trenējies tieši tajā, kas vēl nesanāk.</p>' +
    `<div class="card glow row between"><div><div style="margin-bottom:6px">${proBadge}</div>` +
    `<h2 style="margin:0">${pro ? 'Tev ir pilna piekļuve visam saturam!' : 'Izvēlies sev ērtāko plānu'}</h2>` +
    `<p class="muted" style="margin:4px 0 0">${
      accountLoggedIn
        ? `Pieteicies kā <b>${esc(accountEmail)}</b>.`
        : 'Vispirms piesakies vai izveido kontu: Pro ieslēdzam kontam ar pasūtījumā norādīto e-pastu.'
    }</p></div>` +
    `<div class="row">${
      accountLoggedIn && !pro
        ? `<button class="btn sm" id="refresh-sub">${icon('refresh', 14)} Pārbaudīt statusu</button>`
        : ''
    }${accountLoggedIn ? '' : `<a class="btn sm primary" href="/konts">${icon('profile', 14)} Pieteikties kontā</a>`}</div></div>` +
    '<div class="grid cols-3 mt2">' +
    '<div class="card"><h3>Saproti kļūdu</h3><p>Pēc atbildes eksāmenā atver risinājumu soli pa solim ar tieši tava uzdevuma skaitļiem.</p></div>' +
    '<div class="card"><h3>Pamēģini vēlreiz</h3><p>Atver līdzīgu uzdevumu ar citiem skaitļiem un pārbaudi, vai tagad sanāk. Eksāmena rezultātu tas nemaina.</p></div>' +
    '<div class="card"><h3>Trenē vājākos tematus</h3><p><a href="/trenins">Treniņš</a> sākas ar tematiem, kuros tev eksāmenos ir zemākais rezultāts. Tematus vari mainīt.</p></div>' +
    '</div>' +
    '<div class="grid cols-2 mt2">' +
    '<div class="card plan-card">' +
    '<span class="tag">Elastīgs</span>' +
    '<h2 style="margin-top:10px">Mēneša plāns</h2>' +
    '<div class="plan-price">4,99 € <small>/ mēnesī</small></div>' +
    '<p class="muted">Piemērots ātrai sagatavošanai kontroldarbam vai eksāmenam.</p>' +
    `<ul class="paywall-list">${saturs}<li>✓ Atceļams jebkurā brīdī</li></ul>` +
    `<div class="mt"><button class="btn primary" style="width:100%" id="sub-month">${
      pro ? '✓ Plāns aktīvs' : 'Izvēlēties mēneša plānu'
    }</button></div></div>` +
    '<div class="card glow plan-card featured">' +
    '<span class="tag good">Ietaupi 50%</span>' +
    '<h2 style="margin-top:10px">Mācību gada plāns</h2>' +
    '<div class="plan-price">29,99 € <small>/ gadā</small></div>' +
    '<p class="muted">Treniņš un risinājumi visam mācību gadam, ~2,50 € mēnesī.</p>' +
    `<ul class="paywall-list">${saturs}<li>✓ Viens maksājums visam gadam</li></ul>` +
    `<div class="mt"><button class="btn primary" style="width:100%" id="sub-year">${
      pro ? '✓ Plāns aktīvs' : 'Izvēlēties gada plānu'
    }</button></div></div></div>` +
    (pro
      ? ''
      : '<p class="galvenais mt"><b>Kā ieslēdzas Pro.</b> Pasūtījumu noformē JA Latvia katalogā. Pro tavam kontam ieslēdzam manuāli 3 darba dienu laikā pēc apmaksas. ' +
        `Pasūtījumā norādi to pašu e-pastu, kas ir tavam Physix kontam. Ja pēc 3 darba dienām Pro vēl nav ieslēgts, raksti uz <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</p>`) +
    '<div id="checkout-msg" class="mt"></div>' +
    '<div class="card mt2"><h2>Plānu salīdzinājums</h2>' +
    `<p>Bez maksas paliek visu ${KURSI.length} tematu nodarbības, visi eksāmeni, viens risinājuma paraugs katrā eksāmenā un ${BEZMAKSAS_SIM} simulācijas.</p>` +
    '<table><tr><th>Iespēja</th><th>Bezmaksas</th><th>Physix Pro</th></tr>' +
    `<tr><td>Nodarbības (${KURSI.length} temati, ${NODARBIBU_SKAITS} nodarbības)</td><td>✓ Visas</td><td>✓ Visas</td></tr>` +
    '<tr><td>Vecās tēmas (10, atveramas no vecajām saitēm)</td><td>1 visa, pārējām 9 – tikai pirmie 1–2 soļi</td><td>✓ Visas</td></tr>' +
    '<tr><td>Eksāmeni un pārbaudes darbi</td><td>✓ Visi</td><td>✓ Visi</td></tr>' +
    '<tr><td>Risinājumi soli pa solim eksāmenu aprēķinu uzdevumiem*</td><td>1 paraugs katrā eksāmenā</td><td>✓ Visi</td></tr>' +
    '<tr><td>Līdzīgi uzdevumi ar jauniem skaitļiem*</td><td>–</td><td>✓ Bez ierobežojuma</td></tr>' +
    '<tr><td>Treniņš izvēlētos tematos</td><td>–</td><td>✓ Bez ierobežojuma</td></tr>' +
    `<tr><td>Simulācijas</td><td>${BEZMAKSAS_SIM} no ${SIM_SKAITS}</td><td>✓ Visas ${SIM_SKAITS}</td></tr>` +
    `<tr><td>${Object.values(PRO_SIM).join(', ')}</td><td>–</td><td>✓ Iekļauts</td></tr>` +
    '<tr><td>Progresa saglabāšana mākonī</td><td>✓ Ar kontu</td><td>✓ Ar kontu</td></tr></table>' +
    '<p class="muted">* Aprēķinu uzdevumiem, kuriem skaitļi katrā mēģinājumā ir citi. Cik to ir eksāmenā, atkarīgs no temata. Pārējiem eksāmena jautājumiem redzama pareizā atbilde, bet nav risinājuma soļu.</p></div>' +
    '<p class="muted center mt" style="font-size:.84rem">Visas cenas norādītas EUR. Atceļams jebkurā brīdī. Iegādājoties <b>Physix Pro</b>, piemērojami <a href="/noteikumi">lietošanas noteikumi</a> (t.sk. ES 14 dienu atteikuma tiesību nosacījumi digitālajam saturam), <a href="/privatums">privātuma politika</a> un <a href="/sikdatnes">sīkdatņu politika</a>.</p>';

  const msg = $<HTMLElement>('#checkout-msg', root)!;

  function handleCheckout(plan: 'monthly' | 'yearly'): void {
    if (pro) {
      toast('Physix Pro jau ir aktīvs tavā kontā!', 'good');
      return;
    }
    const planLabel = plan === 'monthly' ? 'Mēneša plāns (4,99 €/mēn)' : 'Mācību gada plāns (29,99 €/gadā)';

    if (!accountLoggedIn) {
      msg.innerHTML =
        '<div class="card glow">' +
        '<h3>Vispirms piesakies kontā</h3>' +
        '<p class="muted">Physix Pro tavā kontā ieslēdzam manuāli 3 darba dienu laikā pēc apmaksas, tāpēc vispirms piesakies vai izveido kontu. ' +
        'Vari arī vispirms doties uz katalogu un pasūtījumā norādīt to pašu e-pastu, ar kuru reģistrēsies.</p>' +
        `<div class="row mt"><a class="btn primary" href="/konts">${icon('profile', 16)} Pieteikties kontā</a>` +
        `<a class="btn" href="${esc(purchaseUrl)}" target="_blank" rel="noopener noreferrer">Pirkt JA Latvia katalogā (${esc(planLabel)})</a>` +
        '</div></div>';
      msg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }

    msg.innerHTML =
      '<div class="card glow">' +
      `<h3>Pirkums: ${esc(planLabel)}</h3>` +
      `<p class="muted">Abonementa iegāde notiek JA Latvia katalogā (<code>jalatvia.lv/katalogs/physix</code>). Pirkuma brīdī norādi savu konta e-pastu (<b>${esc(accountEmail)}</b>) — Pro ieslēgsim manuāli 3 darba dienu laikā pēc apmaksas. Vai tas jau izdarīts, šeit redzēsi, nospiežot „Pārbaudīt statusu”.</p>` +
      `<div class="row mt"><a class="btn primary" href="${esc(purchaseUrl)}" target="_blank" rel="noopener noreferrer">Atvērt JA Latvia katalogu</a></div>` +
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
        toast('Pro vēl nav ieslēgts. To darām manuāli 3 darba dienu laikā pēc apmaksas.');
      }
      renderPricingView(root);
    };
  }
}
