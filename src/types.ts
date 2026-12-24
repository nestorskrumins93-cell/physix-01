import type { IconName } from './core/icons';

export type CleanupFn = () => void;
export type ViewFn = (root: HTMLElement, rest: string[]) => CleanupFn | void;

interface HistoryEntry {
  date: string;
  name: string;
  score: number;
  total: number;
  pct: number;
}

/** Bloks ir teksts (t) vai nodarbība (n: "8.1/0", nos: tās nosaukums). */
export interface Piezime {
  nos: string;
  bloki: { t?: string; n?: string; nos?: string }[];
  laiks: number;
  dzesta?: boolean;
}

export interface StoreState {
  name: string;
  level: string;
  theme: 'dark' | 'light';
  xp: number;
  lessonSeen: Record<string, Record<number, boolean>>;
  completed: string[];
  /** Pabeigtās nodarbības: "8.1/0". */
  kursi: string[];
  /** Labākais rezultāts (%) klases eksāmenā vai temata darbā. */
  eksameni: Record<string, number>;
  /** Labākais zvaigžņu skaits (1–3) nodarbībā "8.1/0" vai bosa spēlē "11.2/boss". */
  zvaigznes: Record<string, number>;
  klusums: boolean;
  piezimes: Record<string, Piezime>;
  lastTopic: string | null;
  lastStep: number;
  solved: number;
  streak: number;
  bestStreak: number;
  lastDay: string;
  xpLog: Record<string, number>;
  history: HistoryEntry[];
  flags: Record<string, boolean>;
  daily: Record<string, boolean>;
  ach: string[];
  bestTest: number;
  fontScale?: 'md' | 'lg' | 'xl';
  highContrast?: boolean;
  reduceMotion?: boolean;
  wideReading?: boolean;
}

export interface MCQuestion {
  type: 'mc';
  q: string;
  options: string[];
  explain: string;
}

export interface NumQuestion {
  type: 'num';
  q: string;
  answer: number;
  unit: string;
  explain: string;
}

export type Question = MCQuestion | NumQuestion;

export interface AchievementDef {
  id: string;
  icon: IconName;
  title: string;
  desc: string;
  test: (s: StoreState) => boolean;
}

interface SimParamNumber {
  id: string;
  type?: 'number';
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  value: number;
}

interface SimParamSelect {
  id: string;
  type: 'select';
  label: string;
  options: [string, string][];
  value: string;
}

type SimParam = SimParamNumber | SimParamSelect;

export interface Palette {
  text: string;
  muted: string;
  accent: string;
  accent2: string;
  el: string;
  good: string;
  bad: string;
  warn: string;
  border: string;
}

export interface SimDef<S = Record<string, any>> {
  id: string;
  icon: string;
  title: string;
  desc: string;
  theory: string;
  free?: boolean;
  bezLaika?: boolean;
  isStatic?: boolean;
  params: SimParam[];
  reset: (p: any) => S;
  step: (st: S, p: any, dt: number) => void;
  draw: (ctx: CanvasRenderingContext2D, W: number, H: number, p: any, st: S, c: Palette) => void;
  read: (p: any, st: S) => [string, string][];
  calc?: (p: any) => any;
  acc?: (p: any) => number;
  isIdle?: (st: S, p: any) => boolean;
  customMount?: (box: HTMLElement) => CleanupFn;
  /** Peles / skāriena notikums uz audekla; true = stāvoklis mainīts, jāpārzīmē. */
  pointer?: (st: S, p: any, tips: 'down' | 'move' | 'up', x: number, y: number, W: number, H: number) => boolean;
}

export type SimEqFn = (p: any, st: any) => [string, string, string][];

export interface LessonStep {
  title: string;
  render: (root: HTMLElement) => CleanupFn | void;
}

export type SchoolClass = '8. klase' | '9. klase' | '10.–12. klase';

export interface TopicDef {
  id: string;
  no: number;
  title: string;
  klase: SchoolClass;
  grade: string;
  freeSteps?: number[];
  steps: LessonStep[];
}
