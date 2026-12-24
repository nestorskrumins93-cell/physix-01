import type { AchievementDef, Palette, StoreState } from '../types';

const KEY = 'fizikalv:v2';

const defaults = (): StoreState => ({
  name: '',
  level: '8. klase',
  theme: 'dark',
  xp: 0,
  lessonSeen: {},
  completed: [],
  kursi: [],
  eksameni: {},
  zvaigznes: {},
  klusums: false,
  piezimes: {},
  visited: [],
  lastTopic: null,
  lastStep: 0,
  solved: 0,
  streak: 0,
  bestStreak: 0,
  lastDay: '',
  xpLog: {},
  history: [],
  tags: {},
  flags: {},
  daily: {},
  ach: [],
  bestTest: 0,
  fontScale: 'md',
  highContrast: false,
  reduceMotion: false,
  wideReading: false,
});

const pad = (n: number): string => String(n).padStart(2, '0');

export const dayKey = (d: Date = new Date()): string =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// Līdz 2026-12 nodarbības un eksāmeni glabājās atsevišķās atslēgās – vienreiz pārceļ uz kopējo stāvokli.
// [versija, temats, no kura indeksa vecās nodarbības pabīdās par vienu]
const PARBIDES: [string, string, number][] = [
  ['v2', '8.1', 5],
  ['v3', '8.5', 5],
  ['v3', '8.7', 7],
  ['v3', '9.6', 5],
];
function parcelVecos(s: StoreState): void {
  const kursi = localStorage.getItem('physix-kursi');
  const eksameni = localStorage.getItem('physix-eksameni');
  if (!kursi && !eksameni) return;
  const nobidit = PARBIDES.filter(([v]) => !localStorage.getItem(`physix-kursi-${v}`));
  const vecie = (JSON.parse(kursi || '[]') as string[]).map((k) => {
    const [id, nr] = k.split('/');
    return `${id}/${+nr + nobidit.filter(([, t, no]) => t === id && +nr >= no).length}`;
  });
  s.kursi = [...new Set([...s.kursi, ...vecie])];
  s.eksameni = { ...JSON.parse(eksameni || '{}'), ...s.eksameni };
  localStorage.setItem(KEY, JSON.stringify(s));
  ['', '-v2', '-v3'].forEach((v) => localStorage.removeItem(`physix-kursi${v}`));
  localStorage.removeItem('physix-eksameni');
}

function loadState(): StoreState {
  const s = defaults();
  try {
    Object.assign(s, JSON.parse(localStorage.getItem(KEY) || '{}'));
    parcelVecos(s);
  } catch {
    // krātuve nav pieejama vai bojāta
  }
  return s;
}

let state: StoreState = loadState();
let achievementsList: AchievementDef[] = [];
let onSaveHook: (() => void) | null = null;
let refreshSideHook: (() => void) | null = null;
let cachedPalette: Palette | null = null;
let cachedPaletteTheme: string | null = null;

export function setAchievementsProvider(list: AchievementDef[]): void {
  achievementsList = list;
}

export function setOnSaveHook(fn: (() => void) | null): void {
  onSaveHook = fn;
}

export function setRefreshSideHook(fn: (() => void) | null): void {
  refreshSideHook = fn;
}

export function refreshSide(): void {
  refreshSideHook?.();
}

export function invalidatePalette(): void {
  cachedPalette = null;
  cachedPaletteTheme = null;
}

export function getPalette(): Palette {
  const theme = document.documentElement.dataset.theme || 'dark';
  if (cachedPalette && cachedPaletteTheme === theme) return cachedPalette;
  const cs = getComputedStyle(document.documentElement);
  const g = (name: string) => cs.getPropertyValue(name).trim();
  cachedPalette = {
    text: g('--text'),
    muted: g('--muted'),
    accent: g('--accent'),
    accent2: g('--accent2'),
    el: g('--electric'),
    good: g('--good'),
    bad: g('--bad'),
    warn: g('--warn'),
    border: g('--border-strong'),
  };
  cachedPaletteTheme = theme;
  return cachedPalette;
}

function writeStorage(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
  onSaveHook?.();
}

export const store = {
  get: (): StoreState => state,
  save: writeStorage,
  level: (): number => Math.floor(state.xp / 100) + 1,
  dayKey,
  touchDay(): void {
    const t = dayKey();
    if (state.lastDay === t) return;
    const y = new Date();
    y.setDate(y.getDate() - 1);
    state.streak = state.lastDay === dayKey(y) ? state.streak + 1 : 1;
    state.lastDay = t;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
  },
  checkAch(deferSave = false): boolean {
    let changed = false;
    for (const a of achievementsList) {
      if (!state.ach.includes(a.id) && a.test(state)) {
        state.ach.push(a.id);
        changed = true;
        toast(`Sasniegums: ${a.title}`, 'good');
      }
    }
    if (changed && !deferSave) writeStorage();
    return changed;
  },
  addXP(n: number, why?: string): void {
    const before = store.level();
    state.xp += n;
    const today = dayKey();
    state.xpLog[today] = (state.xpLog[today] || 0) + n;
    store.touchDay();
    toast(`+${n} XP${why ? ` · ${why}` : ''}`);
    if (store.level() > before) toast(`Jauns līmenis: ${store.level()}`, 'good');
    store.checkAch(true);
    writeStorage();
    refreshSideHook?.();
  },
  flag(name: string, xp?: number, why?: string): boolean {
    if (state.flags[name]) return false;
    state.flags[name] = true;
    if (xp) {
      store.addXP(xp, why);
    } else {
      store.checkAch(true);
      writeStorage();
    }
    return true;
  },
  recordTag(tag: string | undefined, ok: boolean): void {
    if (!tag) return;
    const t = state.tags[tag] || { ok: 0, total: 0 };
    t.total++;
    if (ok) t.ok++;
    state.tags[tag] = t;
    writeStorage();
  },
  visit(entry: { route: string; title: string }): void {
    document.title = `${entry.title} – Physix`;
    state.visited = [entry].concat(state.visited.filter((v) => v.route !== entry.route)).slice(0, 5);
    store.touchDay();
    writeStorage();
  },
  /** Ieraksta testa vai eksāmena rezultātu vēsturē un piešķir XP. */
  addResult(name: string, ok: number, total: number): { ok: number; total: number; pct: number } {
    const pct = Math.round((ok / total) * 100);
    const date = new Date().toLocaleString('lv-LV', { dateStyle: 'short', timeStyle: 'short' });
    state.history = [{ date, name, score: ok, total, pct }, ...state.history].slice(0, 30);
    state.solved += ok;
    state.bestTest = Math.max(state.bestTest, pct);
    store.addXP(ok * 3 + (pct === 100 ? 10 : 0), 'tests');
    return { ok, total, pct };
  },
  markCompleted(topicId: string): boolean {
    if (state.completed.includes(topicId)) return false;
    state.completed.push(topicId);
    store.addXP(50, 'tēma pabeigta');
    return true;
  },
  reset(): void {
    try {
      localStorage.removeItem(KEY);
    } catch {
      // ignore
    }
    state = defaults();
  },
};

// Navigācija bez lapas pārlādes (History API)
export function iet(cels: string): void {
  history.pushState(null, '', cels);
  dispatchEvent(new PopStateEvent('popstate'));
}

export const $ = <T extends Element = HTMLElement>(q: string, r: ParentNode = document): T | null =>
  r.querySelector<T>(q);

export const $$ = <T extends Element = HTMLElement>(q: string, r: ParentNode = document): T[] =>
  Array.from(r.querySelectorAll<T>(q));

const ESC_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export const esc = (x: unknown): string =>
  String(x).replace(/[&<>"']/g, (c) => ESC_MAP[c]);

// bez garumzīmēm, atstarpēm un TeX zīmēm: "svarsts" atrod "svārsts", "f=mg" atrod "F = mg"
const atslega = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}=+.,-]/gu, '');
console.assert(atslega('Šķidruma  v_0²') === 'skidrumav02');

export const mekletajs = (piemers: string): string =>
  `<input type="text" class="meklet" placeholder="${esc(piemers)}" aria-label="Meklēt"><p class="muted" role="status"></p>`;

/** Rāda tikai tos [data-meklet] elementus, kas atbilst meklētājam; tukšas sadaļas paslēpj. */
export function meklet(root: HTMLElement): void {
  const lauks = $<HTMLInputElement>('.meklet', root)!;
  lauks.oninput = () => {
    const q = atslega(lauks.value);
    $$('[data-meklet]', root).forEach((e) => (e.hidden = !atslega(e.dataset.meklet!).includes(q)));
    $$('section:has([data-meklet])', root).forEach((s) => (s.hidden = !$('[data-meklet]:not([hidden])', s)));
    lauks.nextElementSibling!.textContent = $('[data-meklet]:not([hidden])', root) ? '' : 'Nekas nav atrasts.';
  };
}

export function shuffle<T>(arr: T[], rng: () => number = Math.random): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashStr(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function fmt(x: number): string {
  if (!isFinite(x)) return '—';
  if (x === 0) return '0';
  const a = Math.abs(x);
  const t = a >= 1e7 || a < 1e-4
    ? x.toExponential(3).replace(/\.?0+e/, 'e')
    : String(parseFloat(x.toPrecision(6)));
  return t.replace('.', ',');
}

export function parseNum(str: string): number {
  const t = String(str).trim().replace(/\s/g, '').replace(',', '.');
  return /^-?\d+(\.\d+)?$/.test(t) ? parseFloat(t) : NaN;
}

export function toast(msg: string, kind?: string): void {
  const box = document.getElementById('toasts');
  if (!box) return;
  const d = document.createElement('div');
  d.className = `toast${kind ? ` ${kind}` : ''}`;
  d.textContent = msg;
  box.appendChild(d);
  setTimeout(() => {
    d.classList.add('out');
    setTimeout(() => d.remove(), 400);
  }, 2600);
}
