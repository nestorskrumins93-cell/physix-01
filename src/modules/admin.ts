import { icon } from '../core/icons';
import { $, esc, toast } from '../core/store';
import { api, isAdmin, isLoggedIn, refreshPremiumStatus } from './account';

interface AdminUserRow {
  id: string;
  email: string;
  createdAt: string | null;
  premium: boolean;
  expiresAt: string | null;
  source: string | null;
  stripeLinked: boolean;
}

function formatLvDate(iso: string | null): string {
  if (!iso) return 'Bez termiņa';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('lv-LV', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function apiRequest<T>(url: string, opts: { method: string; body?: unknown }) {
  return api<T>(opts.method, url, opts.body);
}

export function renderAdminView(root: HTMLElement): void {
  if (!isLoggedIn() || !isAdmin()) {
    root.innerHTML = '';
    return;
  }

  root.innerHTML =
    `<div class="page-head"><h1>${icon('crown', 22)} Administrators — Physix Pro pārvaldība</h1>` +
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
    `<button type="submit" class="btn primary" id="adm-grant-btn">${icon('gift', 16)} Piešķirt Physix Pro</button>` +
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
    const res = await apiRequest<{
      users?: AdminUserRow[];
      error?: string;
      message?: string;
    }>('/api/admin/users', { method: 'GET' });

    if (!res.ok) {
      usersEl.innerHTML = `<p class="no">${esc(res.data.error || res.data.message || 'Neizdevās ielādēt lietotājus.')}</p>`;
      return;
    }
    const users = res.data.users || [];

    if (!users.length) {
      usersEl.innerHTML = '<p class="muted">Vēl nav reģistrētu lietotāju.</p>';
      return;
    }

    usersEl.innerHTML =
      '<table><tr><th>E-pasts</th><th>Statuss</th><th>Derīgs līdz</th><th>Darbības</th></tr>' +
      users
        .map((u) => {
          const badge = u.stripeLinked
            ? '<span class="tag good">✓ Stripe Pro</span>'
            : u.premium
              ? '<span class="tag good">✓ Pro aktīvs</span>'
              : '<span class="tag">Bezmaksas</span>';
          const expiry = u.premium ? formatLvDate(u.expiresAt) : '—';
          const revokeBtn =
            u.premium && !u.stripeLinked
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
        const email = btn.dataset.grant;
        if (email) void grantForEmail(email, 1, btn);
      };
    });

    usersEl.querySelectorAll<HTMLButtonElement>('[data-revoke]').forEach((btn) => {
      btn.onclick = () => {
        const email = btn.dataset.revoke;
        if (email) void revokeForEmail(email, btn);
      };
    });
  }

  async function grantForEmail(email: string, months: number, busyBtn?: HTMLButtonElement): Promise<void> {
    if (busyBtn) busyBtn.disabled = true;
    msgEl.innerHTML = '<span class="muted">Piešķir Pro piekļuvi…</span>';

    const res = await apiRequest<{ ok?: boolean; email?: string; expiresAt?: string; error?: string }>(
      '/api/admin/grant-premium',
      { method: 'POST', body: { email, months } }
    );

    const grantedEmail = res.data.email || email;
    const expiresAt = res.data.expiresAt || null;

    if (busyBtn) busyBtn.disabled = false;
    if (!res.ok) {
      msgEl.innerHTML = `<span class="no">${esc(res.data.error || (res.data as any).message || 'Neizdevās piešķirt Pro.')}</span>`;
      return;
    }

    const untilText = formatLvDate(expiresAt);
    msgEl.innerHTML = `<span class="ok">✓ Piešķirts Physix Pro kontam <b>${esc(grantedEmail)}</b> līdz <b>${esc(untilText)}</b>.</span>`;
    toast(`Physix Pro piešķirts: ${email}`, 'good');
    void refreshPremiumStatus();
    void loadUsers();
  }

  async function revokeForEmail(email: string, busyBtn?: HTMLButtonElement): Promise<void> {
    if (busyBtn) busyBtn.disabled = true;
    msgEl.innerHTML = '<span class="muted">Noņem Pro piekļuvi…</span>';

    const res = await apiRequest<{ ok?: boolean; email?: string; error?: string }>('/api/admin/revoke-premium', {
      method: 'POST',
      body: { email },
    });

    if (busyBtn) busyBtn.disabled = false;
    if (!res.ok) {
      msgEl.innerHTML = `<span class="no">${esc(res.data.error || (res.data as any).message || 'Neizdevās noņemt Pro.')}</span>`;
      return;
    }

    msgEl.innerHTML = `<span class="ok">Pro piekļuve noņemta kontam <b>${esc(email)}</b>.</span>`;
    toast(`Pro noņemts: ${email}`);
    void refreshPremiumStatus();
    void loadUsers();
  }

  form.onsubmit = (e) => {
    e.preventDefault();
    const email = $<HTMLInputElement>('#adm-email', root)!.value.trim();
    const months = Number($<HTMLSelectElement>('#adm-months', root)!.value) || 1;
    if (!email) return;
    void grantForEmail(email, months, grantBtn);
  };

  refreshBtn.onclick = () => void loadUsers();
  void loadUsers();
}
