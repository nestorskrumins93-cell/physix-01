import { icon } from '../core/icons';
import { $, esc } from '../core/store';
import { api, isAdmin, refreshPremiumStatus } from './account';

interface AdminUserRow {
  email: string;
  pro: boolean;
  proLidz: string | null;
  stripe: boolean;
}

function formatLvDate(iso: string | null): string {
  if (!iso) return 'Bez termiņa';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('lv-LV', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function renderAdminView(root: HTMLElement): void {
  if (!isAdmin()) {
    root.innerHTML = '';
    return;
  }

  root.innerHTML =
    `<div class="page-head"><h1>${icon('settings', 22)} Administrators — Physix Pro pārvaldība</h1>` +
    '<p>Piešķir vai pagarini Physix Pro piekļuvi jebkuram reģistrētam e-pastam uz 1 mēnesi vai ilgāk.</p></div>' +
    '<div class="card glow">' +
    '<h2>Piešķirt Physix Pro pēc e-pasta</h2>' +
    '<form id="admin-grant-form">' +
    '<div class="grid cols-2">' +
    '<label class="f"><b>Lietotāja e-pasts</b><input type="email" id="adm-email" required placeholder="skolens@piemers.lv" autocomplete="off"></label>' +
    '<label class="f"><b>Termiņš</b><select id="adm-months">' +
    '<option value="1" selected>1 mēnesis (noklusējums)</option>' +
    '<option value="2">2 mēneši</option>' +
    '<option value="3">3 mēneši</option>' +
    '<option value="6">6 mēneši</option>' +
    '<option value="12">12 mēneši</option>' +
    '</select></label>' +
    '</div>' +
    '<div class="row mt">' +
    `<button type="submit" class="btn primary" id="adm-grant-btn">${icon('certificate', 16)} Piešķirt Physix Pro</button>` +
    `<button type="button" class="btn" id="adm-refresh-btn">${icon('refresh', 16)} Atjaunot sarakstu</button>` +
    '</div>' +
    '</form>' +
    '<div id="adm-msg" class="mt"></div>' +
    '</div>' +
    '<div class="card mt2">' +
    '<h2>Reģistrētie lietotāji</h2>' +
    '<div id="adm-users"><p class="muted">Ielādē lietotājus…</p></div>' +
    '</div>';

  const msgEl = $<HTMLElement>('#adm-msg', root)!;
  const usersEl = $<HTMLElement>('#adm-users', root)!;
  const form = $<HTMLFormElement>('#admin-grant-form', root)!;
  const grantBtn = $<HTMLButtonElement>('#adm-grant-btn', root)!;
  const refreshBtn = $<HTMLButtonElement>('#adm-refresh-btn', root)!;

  async function loadUsers(): Promise<void> {
    usersEl.innerHTML = '<p class="muted">Ielādē lietotājus…</p>';
    const { data: users, kluda } = await api<AdminUserRow[]>('admin');
    if (!users) {
      usersEl.innerHTML = `<p class="no">${esc(kluda)}</p>`;
      return;
    }
    if (!users.length) {
      usersEl.innerHTML = '<p class="muted">Vēl nav reģistrētu lietotāju.</p>';
      return;
    }

    usersEl.innerHTML =
      '<table><tr><th>E-pasts</th><th>Statuss</th><th>Derīgs līdz</th><th>Darbības</th></tr>' +
      users
        .map((u) => {
          const badge = u.stripe
            ? '<span class="tag good">✓ Stripe Pro</span>'
            : u.pro
              ? '<span class="tag good">✓ Pro aktīvs</span>'
              : '<span class="tag">Bezmaksas</span>';
          const expiry = u.pro ? formatLvDate(u.proLidz) : '—';
          const revokeBtn =
            u.pro && !u.stripe
              ? `<button type="button" class="btn sm danger" data-revoke="${esc(u.email)}">Noņemt Pro</button>`
              : '';
          return (
            `<tr><td><b>${esc(u.email)}</b></td><td>${badge}</td><td>${esc(expiry)}</td>` +
            `<td><div class="row" style="gap:6px">` +
            `<button type="button" class="btn sm" data-grant="${esc(u.email)}">+1 mēn.</button>` +
            revokeBtn +
            '</div></td></tr>'
          );
        })
        .join('') +
      '</table>';

    usersEl.querySelectorAll<HTMLButtonElement>('[data-grant]').forEach((btn) => {
      btn.onclick = () => {
        void mainitPro(btn.dataset.grant!, 1, btn);
      };
    });

    usersEl.querySelectorAll<HTMLButtonElement>('[data-revoke]').forEach((btn) => {
      btn.onclick = () => {
        void mainitPro(btn.dataset.revoke!, 0, btn);
      };
    });
  }

  /** 0 mēnešu noņem Pro. */
  async function mainitPro(epasts: string, menesi: number, poga: HTMLButtonElement): Promise<void> {
    poga.disabled = true;
    msgEl.innerHTML = '<span class="muted">Brīdi…</span>';
    const { data, kluda } = await api<{ proLidz: string | null }>('admin', { epasts, menesi });
    poga.disabled = false;
    if (!data) {
      msgEl.innerHTML = `<span class="no">${esc(kluda)}</span>`;
      return;
    }
    msgEl.innerHTML = `<span class="ok">${
      menesi ? `✓ Piešķirts Physix Pro kontam <b>${esc(epasts)}</b> līdz <b>${formatLvDate(data.proLidz)}</b>.` : `Pro piekļuve noņemta kontam <b>${esc(epasts)}</b>.`
    }</span>`;
    void refreshPremiumStatus();
    void loadUsers();
  }

  form.onsubmit = (e) => {
    e.preventDefault();
    const email = $<HTMLInputElement>('#adm-email', root)!.value.trim();
    const months = Number($<HTMLSelectElement>('#adm-months', root)!.value) || 1;
    if (!email) return;
    void mainitPro(email, months, grantBtn);
  };

  refreshBtn.onclick = () => void loadUsers();
  void loadUsers();
}
