import { $, esc, toast } from '../core/store';
import { getAccessToken, isAdmin, isLoggedIn, refreshPremiumStatus } from './account';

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

async function apiRequest<T>(url: string, opts: { method: string; body?: unknown }): Promise<{ ok: boolean; status: number; data: T }> {
  const token = await getAccessToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(url, {
    method: opts.method,
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });

  const data = (await res.json().catch(() => ({}))) as T;
  return { ok: res.ok, status: res.status, data };
}

export function renderAdminView(root: HTMLElement): void {
  if (!isLoggedIn()) {
    root.innerHTML =
      '<div class="page-head"><h1>👑 Administrators</h1><p>Piekļuve Pro abonementu pārvaldībai.</p></div>' +
      '<div class="card"><p class="muted">Vispirms piesakies ar administratora kontu.</p>' +
      '<div class="row mt"><a class="btn primary" href="#/konts">🔐 Pieteikties kontā</a></div></div>';
    return;
  }

  if (!isAdmin()) {
    root.innerHTML =
      '<div class="page-head"><h1>👑 Administrators</h1></div>' +
      '<div class="card"><p class="no">Šim kontam nav administratora tiesību.</p>' +
      '<div class="row mt"><a class="btn" href="#/sakums">← Atpakaļ uz sākumu</a></div></div>';
    return;
  }

  root.innerHTML =
    '<div class="page-head"><h1>👑 Administrators — Physix Pro pārvaldība</h1>' +
    '<p>Piešķir vai pagarini Physix Pro piekļuvi jebkuram reģistrētam e-pastam uz 1 mēnesi vai ilgāk.</p></div>' +
    '<div class="card glow">' +
    '<h2>🎁 Piešķirt Physix Pro pēc e-pasta</h2>' +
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
    '<button type="submit" class="btn primary" id="adm-grant-btn">🎁 Piešķirt Physix Pro</button>' +
    '<button type="button" class="btn" id="adm-refresh-btn">🔄 Atjaunot sarakstu</button>' +
    '</div>' +
    '</form>' +
    '<div id="adm-msg" class="mt"></div>' +
    '</div>' +
    '<div class="card mt2">' +
    '<h2>📋 Reģistrētie lietotāji</h2>' +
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
      schemaHasExpiryColumn?: boolean;
    }>('/api/admin/users', { method: 'GET' });

    if (!res.ok) {
      usersEl.innerHTML =
        `<p class="no">${esc(res.data.error || 'Neizdevās ielādēt lietotājus.')}</p>` +
        (res.status === 503
          ? '<p class="muted">Pārliecinies, ka servera vidē (AI Studio Secrets vai Vercel Environment Variables) ir iestatīts <code>SUPABASE_SERVICE_ROLE_KEY</code>.</p>'
          : '');
      return;
    }

    const users = res.data.users || [];
    if (!users.length) {
      usersEl.innerHTML = '<p class="muted">Vēl nav reģistrētu lietotāju.</p>';
      return;
    }

    const schemaHint =
      res.data.schemaHasExpiryColumn === false
        ? '<p class="muted" style="font-size:.84rem;margin-bottom:10px">ℹ️ Termiņš tiek glabāts Supabase lietotāja metadatos. Lai redzētu arī <code>premium_lidz</code> kolonnu <code>profili</code> tabulā, palaid <code>supabase/admin_premium.sql</code>.</p>'
        : '';

    usersEl.innerHTML =
      schemaHint +
      '<table><tr><th>E-pasts</th><th>Statuss</th><th>Derīgs līdz</th><th>Darbības</th></tr>' +
      users
        .map((u) => {
          const badge = u.stripeLinked
            ? '<span class="tag good">💳 Stripe Pro</span>'
            : u.premium
              ? '<span class="tag good">🎁 Pro aktīvs</span>'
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

    if (busyBtn) busyBtn.disabled = false;

    if (!res.ok) {
      msgEl.innerHTML = `<span class="no">${esc(res.data.error || 'Neizdevās piešķirt Pro.')}</span>`;
      return;
    }

    const untilText = formatLvDate(res.data.expiresAt || null);
    msgEl.innerHTML = `<span class="ok">✔ Piešķirts Physix Pro kontam <b>${esc(res.data.email || email)}</b> līdz <b>${esc(untilText)}</b>.</span>`;
    toast(`💎 Physix Pro piešķirts: ${email}`, 'good');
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
      msgEl.innerHTML = `<span class="no">${esc(res.data.error || 'Neizdevās noņemt Pro.')}</span>`;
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
