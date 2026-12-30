import { $, esc } from '../core/store';

const COOKIE_KEY = 'physix:cookie_notice';
export const CONTACT_EMAIL = 'nestorskrumins93@gmail.com';
const SITE_URL = 'https://physixlv.com';

export function renderTermsView(root: HTMLElement): void {
  root.innerHTML =
    '<div class="page-head"><h1>Lietošanas noteikumi</h1>' +
    '<p>Spēkā no 2026. gada 26. decembra<i class="sep" aria-hidden="true"></i>Platforma <b>Physix</b> (' + esc(SITE_URL) + ')</p></div>' +
    '<div class="card">' +
    '<h2>1. Vispārīgie noteikumi</h2>' +
    '<p>Physix ir tiešsaistes fizikas mācību platforma, kas piedāvā mācību tēmas, interaktīvas simulācijas, testus un risinājumus soli pa solim aprēķinu uzdevumiem. Lietojot platformu vai izveidojot kontu, tu piekrīti šiem noteikumiem.</p>' +
    '<h2>2. Konts un vecuma ierobežojums</h2>' +
    '<p>Platformas pamata saturs ir pieejams bez reģistrācijas. Lai izveidotu kontu mākoņa sinhronizācijai un abonementam, tev jābūt vismaz <b>13 gadus</b> vecam (vai jāsaņem vecāku/aizbildņu piekrišana, ja tavā ES valstī noteikts augstāks digitālās piekrišanas vecums). Tu esi atbildīgs par savas paroles drošību.</p>' +
    '<h2>3. Physix Pro abonements un apmaksa</h2>' +
    '<ul>' +
    '<li><b>Plāni:</b> Mēneša plāns (4,99 €/mēn) un Mācību gada plāns (29,99 €/gadā). Visas cenas norādītas eiro (EUR).</li>' +
    '<li><b>Apmaksa un iegāde:</b> Abonementa iegāde notiek caur JA Latvia katalogu (<a href="https://jalatvia.lv/katalogs/physix" target="_blank" rel="noopener noreferrer">jalatvia.lv/katalogs/physix</a>). Physix komanda saņem pasūtījumu no JA Latvia un piekļuvi ieslēdz manuāli 3 darba dienu laikā pēc apmaksas. Piekļuvi ieslēdz Physix kontam ar pasūtījumā norādīto e-pastu. Ja pēc 3 darba dienām tā vēl nav ieslēgta, raksti uz <a href="mailto:' + CONTACT_EMAIL + '">' + CONTACT_EMAIL + '</a>.</li>' +
    '<li><b>Atcelšana:</b> Abonementu vai tā pagarināšanu var atcelt jebkurā brīdī, rakstot uz <a href="mailto:' + CONTACT_EMAIL + '">' + CONTACT_EMAIL + '</a>.</li>' +
    '</ul>' +
    '<h2>4. Atteikuma tiesības (ES patērētājiem)</h2>' +
    '<p>Saskaņā ar ES patērētāju tiesību direktīvu pircējam ir 14 dienu atteikuma tiesības no līguma noslēgšanas brīža. Ja apmaksas brīdī piekrīti tūlītējai digitālā satura (<b>Physix Pro</b>) piekļuves uzsākšanai, tu apstiprini, ka pēc piekļuves aktivizēšanas 14 dienu atteikuma tiesības beidzas. Ja abonements tehnisku iemeslu dēļ nav aktivizējies, sazinies ar mums atmaksai vai risinājumam.</p>' +
    '<h2>5. Intelektuālais īpašums un pieļaujamā lietošana</h2>' +
    '<p>Visi mācību materiāli, simulācijas un platformas kods ir paredzēti personīgai mācīšanās vai skolotāju mācību darba lietošanai. Aizliegts automātiski kopēt, pārdot tālāk vai bojāt platformas darbību.</p>' +
    '<h2>6. Kontakti</h2>' +
    '<p>Jautājumos par noteikumiem, maksājumiem vai atbalstu raksti uz: <a href="mailto:' + CONTACT_EMAIL + '">' + CONTACT_EMAIL + '</a>.</p>' +
    '<p class="mt"><a href="/privatums">Privātuma politika</a><i class="sep" aria-hidden="true"></i><a href="/sikdatnes">Sīkdatņu politika</a></p>' +
    '</div>';
}

export function renderPrivacyView(root: HTMLElement): void {
  root.innerHTML =
    '<div class="page-head"><h1>Privātuma politika</h1>' +
    '<p>Kā <b>Physix</b> apstrādā un aizsargā tavus datus saskaņā ar ES Vispārīgo datu aizsardzības regulu (VDAR / GDPR).</p></div>' +
    '<div class="card">' +
    '<h2>1. Datu pārzinis</h2>' +
    '<p>Datu pārzinis ir <b>Nestors Carjovs Krūmiņš</b>, kas uztur platformu <b>Physix</b> (' + esc(SITE_URL) + ') kā skolēnu mācību uzņēmumu (SMU) „Physix”. SMU ir apstiprinājusi JA Latvia: reģistrācijas numurs V20670012026, darbības laiks 26.10.2026.–31.05.2027. Saziņai par datu aizsardzību: <a href="mailto:' + CONTACT_EMAIL + '">' + CONTACT_EMAIL + '</a>.</p>' +
    '<h2>2. Kādus datus mēs apstrādājam</h2>' +
    '<ul>' +
    '<li><b>Bez konta (viesim):</b> Mācību progress, XP, iestatījumi (motīvs, teksta izmērs, pieejamības izvēles) tiek glabāti tikai tavā pārlūkā (<code>localStorage</code>) un netiek sūtīti uz serveri.</li>' +
    '<li><b>Ar kontu:</b> E-pasta adrese, lietotāja ID, mācību progress, testa rezultāti, piezīmes, sasniegumi, Pro abonementa statuss un paroles jaucējvērtība, no kuras pašu paroli nevar nolasīt (<code>Supabase</code> datubāzē). Drošībai saglabājam arī pieteikšanās laiku, IP adresi un pārlūka veidu.</li>' +
    '<li><b>Apmaksas dati:</b> Abonementa pirkums un apmaksa notiek ārējā platformā <b>JA Latvia</b> (<code>jalatvia.lv/katalogs/physix</code>). Physix nekad neredz un neglabā tavas bankas kartes datus — mēs saņemam tikai pasūtījuma apstiprinājumu, lai aktivizētu Pro piekļuvi tavam e-pastam.</li>' +
    '</ul>' +
    '<h2>3. Datu apstrādes pamats un partneri</h2>' +
    '<p>Datus apstrādājam līguma izpildei (konta un mācību progresa nodrošināšanai) un pamatotām interesēm (pakalpojuma drošībai). Dati var tikt apstrādāti pie šādiem uzticamiem pakalpojumu sniedzējiem: <b>Vercel</b> (vietnes mitināšana un pieteikšanās), <b>Supabase</b> (datubāze), <b>Resend</b> (konta e-pastu sūtīšana), <b>JA Latvia</b> (katalogs un pasūtījumu apstrāde) un <b>PhET, Kolorādo Universitāte</b> (dažās nodarbībās iegultās simulācijas, kas tiek ielādētas no phet.colorado.edu). Burtveidoli un bibliotēkas tiek ielādētas no Physix servera, nevis no trešajām pusēm.</p>' +
    '<h2>4. Glabāšanas ilgums un tavas tiesības</h2>' +
    '<p>Konta datus glabājam tik ilgi, kamēr konts ir aktīvs. Tev saskaņā ar VDAR ir tiesības piekļūt saviem datiem, tos labot, eksportēt vai pieprasīt dzēšanu. Lai dzēstu savu kontu un visus mākoņa datus, raksti uz <a href="mailto:' + CONTACT_EMAIL + '">' + CONTACT_EMAIL + '</a> no sava reģistrētā e-pasta.</p>' +
    '<h2>5. Bērnu privātums</h2>' +
    '<p>Konta izveide paredzēta lietotājiem no 13 gadu vecuma (vai ar vecāku/aizbildņu piekrišanu atbilstoši attiecīgās ES dalībvalsts likumiem).</p>' +
    '<p class="mt"><a href="/noteikumi">Lietošanas noteikumi</a><i class="sep" aria-hidden="true"></i><a href="/sikdatnes">Sīkdatņu politika</a></p>' +
    '</div>';
}

export function renderCookiesView(root: HTMLElement): void {
  root.innerHTML =
    '<div class="page-head"><h1>Sīkdatņu un vietējās krātuves politika</h1>' +
    '<p>Caurspīdīgs pārskats par to, ko Physix saglabā tavā pārlūkā.</p></div>' +
    '<div class="card">' +
    '<h2>1. Tikai tehniski nepieciešamā krātuve</h2>' +
    '<p>Physix <b>neizmanto</b> reklāmas, mārketinga vai trešo pušu izsekošanas sīkdatnes. Mēs izmantojam tikai pārlūka vietējo krātuvi (<code>localStorage</code>) un, ja piesakies kontam, pieteikšanās sīkdatni, kas nepieciešamas vietnes pamatdarbībai:</p>' +
    '<table tabindex="0">' +
    '<tr><th>Nosaukums</th><th>Mērķis</th><th>Tips</th></tr>' +
    '<tr><td><code>fizikalv:v2</code></td><td>Mācību progress, nodarbības, eksāmenu rezultāti, zvaigznes, piezīmes, XP, sērija, skaņas izvēle, motīvs, teksta izmērs un pieejamības iestatījumi</td><td>Nepieciešamā</td></tr>' +
    '<tr><td><code>__Secure-better-auth.session_token</code></td><td>Sīkdatne, kas uztur pieteikšanos kontam līdz 60 dienām (tikai piesakoties)</td><td>Nepieciešamā</td></tr>' +
    '<tr><td><code>physix:konts</code></td><td>Atceras, ka šajā pārlūkā esi pieteicies kontam</td><td>Nepieciešamā</td></tr>' +
    '<tr><td><code>physix:cookie_notice</code></td><td>Atceras, ka esi iepazinies ar šo paziņojumu</td><td>Nepieciešamā</td></tr>' +
    '</table>' +
    '<h2>2. Trešo pušu sīkdatnes pirkuma laikā</h2>' +
    '<p>Ja dodies iegādāties abonementu vietnē <b>JA Latvia</b> (<code>jalatvia.lv/katalogs/physix</code>), attiecīgā vietne var izmantot savas drošības un sesijas sīkdatnes atbilstoši JA Latvia privātuma un sīkdatņu noteikumiem.</p>' +
    '<h2>3. Kā pārvaldīt krātuvi</h2>' +
    '<p>Vari jebkurā laikā izdzēst vietējos datus pārlūka iestatījumos vai sadaļā <b>Mans profils → Dzēst visu progresu</b>.</p>' +
    '<div class="row mt"><button type="button" class="btn sm" id="reopen-cookie-banner">Parādīt paziņojumu vēlreiz</button></div>' +
    '</div>';

  $<HTMLButtonElement>('#reopen-cookie-banner', root)!.onclick = () => {
    try {
      localStorage.removeItem(COOKIE_KEY);
    } catch {
      // ignore
    }
    initCookieBanner(true);
  };
}

export function initCookieBanner(forceShow = false): void {
  const existing = document.getElementById('cookie-banner');
  if (existing) existing.remove();

  if (!forceShow) {
    try {
      if (localStorage.getItem(COOKIE_KEY)) return;
    } catch {
      return;
    }
  }

  const banner = document.createElement('div');
  banner.id = 'cookie-banner';
  banner.className = 'cookie-banner';
  banner.setAttribute('role', 'region');
  banner.setAttribute('aria-label', 'Sīkdatņu un vietējās krātuves paziņojums');
  banner.innerHTML =
    '<div class="cookie-text">' +
    'Physix glabā tikai progresu un iestatījumus tavā pārlūkā — bez izsekošanas. ' +
    '<a href="/sikdatnes">Vairāk</a><a href="/privatums">Privātums</a>' +
    '</div>' +
    '<button type="button" class="btn sm primary" id="cookie-accept">Sapratu</button>';

  const close = (choice: string) => {
    try {
      localStorage.setItem(COOKIE_KEY, choice);
    } catch {
      // ignore
    }
    banner.remove();
  };

  banner.querySelector('#cookie-accept')?.addEventListener('click', () => close('accepted'));
  document.body.appendChild(banner);
}
