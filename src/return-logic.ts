// Логіка блоків «повернення» (чиста, без DOM): скриня дня, виклик дня, тиждень, найближчі цілі, звання.
import { COLLECTION, QUIZ, type Collectible, type Quiz } from "./return-data.ts";

/** Номер дня за UTC (як і серія в кабінеті) */
export const dayNum = (now: Date): number => Math.floor(now.getTime() / 86400000);
export const dayKeyOf = (now: Date): string => now.toISOString().slice(0, 10);

/** Стабільний 32-бітний хеш рядка (FNV-1a): однакові дані дають однакову «випадковість» */
export function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export interface RetState {
  chest: { last: string; item: string; opens: number; owned: Record<string, string> };
  quiz: { answers: Record<string, number>; correct: number; total: number; run: number; lastDay: string };
}
export const emptyState = (): RetState => ({ chest: { last: "", item: "", opens: 0, owned: {} }, quiz: { answers: {}, correct: 0, total: 0, run: 0, lastDay: "" } });

/** Захист від зіпсованого localStorage: беремо лише те, що має правильну форму */
export function sanitize(x: unknown): RetState {
  const s = emptyState();
  if (!x || typeof x !== "object") return s;
  const o = x as Partial<RetState>;
  const n = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
  if (o.chest && typeof o.chest === "object") {
    s.chest.last = typeof o.chest.last === "string" ? o.chest.last : "";
    s.chest.item = typeof o.chest.item === "string" && COLLECTION.some((c) => c.id === o.chest!.item) ? o.chest.item : "";
    s.chest.opens = n(o.chest.opens);
    for (const [k, v] of Object.entries(o.chest.owned ?? {})) if (COLLECTION.some((c) => c.id === k) && typeof v === "string") s.chest.owned[k] = v;
  }
  if (o.quiz && typeof o.quiz === "object") {
    for (const [k, v] of Object.entries(o.quiz.answers ?? {})) if (typeof v === "number" && v >= 0 && v <= 3) s.quiz.answers[k] = v;
    s.quiz.correct = n(o.quiz.correct); s.quiz.total = n(o.quiz.total); s.quiz.run = n(o.quiz.run);
    s.quiz.lastDay = typeof o.quiz.lastDay === "string" ? o.quiz.lastDay : "";
  }
  return s;
}

// ───────────── Скриня дня ─────────────

/** Кидок рідкості: 60% звичайний, 28% рідкісний, 10% епічний, 2% легендарний */
export const rollRarity = (h: number): 0 | 1 | 2 | 3 => { const v = h % 100; return v < 60 ? 0 : v < 88 ? 1 : v < 98 ? 2 : 3; };
/** Кожна 7-ма скриня гарантує щонайменше рідкісний предмет */
export const GUARANTEE_EVERY = 7;

/** Що випаде з наступної скрині: залежить від людини, дня й числа відкритих скринь, тож перезавантаження нічого не змінює.
 *  Спершу шукаємо нові предмети тієї ж рідкості, потім нижчої, потім будь-які нові; коли колекція повна, лишаються повтори */
export function pickItem(uid: string, key: string, opens: number, owned: Record<string, string>): Collectible {
  const h = hash(uid + "|" + key + "|" + opens);
  let r = rollRarity(h);
  if ((opens + 1) % GUARANTEE_EVERY === 0 && r < 1) r = 1;
  const fresh = (x: Collectible): boolean => !owned[x.id];
  for (let rr = r; rr >= 0; rr--) {
    const pool = COLLECTION.filter((x) => x.r === rr && fresh(x));
    if (pool.length) return pool[(h >>> 8) % pool.length];
  }
  const any = COLLECTION.filter(fresh);
  if (any.length) return any[(h >>> 8) % any.length];
  const same = COLLECTION.filter((x) => x.r === r);
  return same[(h >>> 8) % same.length];
}

export const canOpenChest = (s: RetState, key: string): boolean => s.chest.last !== key;

/** Відкриває скриню за день `key`; повертає новий стан і предмет (стан не мутується) */
export function openChest(s: RetState, uid: string, key: string): { state: RetState; item: Collectible; isNew: boolean } | null {
  if (!canOpenChest(s, key)) return null;
  const item = pickItem(uid, key, s.chest.opens, s.chest.owned);
  const isNew = !s.chest.owned[item.id];
  const state: RetState = { ...s, chest: { last: key, item: item.id, opens: s.chest.opens + 1, owned: { ...s.chest.owned, [item.id]: s.chest.owned[item.id] ?? key } } };
  return { state, item, isNew };
}

export const itemsOwned = (s: RetState): number => Object.keys(s.chest.owned).length;

// ───────────── Виклик дня ─────────────

/** Питання дня: усі люди бачать одне й те саме, а послідовність перемішана стабільним хешем і не повторюється, поки не пройде весь набір */
export function quizOfDay(now: Date): Quiz {
  const order = [...QUIZ].sort((a, b) => hash(a.id) - hash(b.id) || (a.id < b.id ? -1 : 1));
  return order[dayNum(now) % order.length];
}

export function answerQuiz(s: RetState, q: Quiz, pick: number, key: string): RetState {
  if (s.quiz.answers[key] !== undefined) return s;
  const ok = pick === q.c;
  // серія правильних відповідей рахується по днях: пропущений день її обриває
  const prev = s.quiz.lastDay ? Math.round((Date.parse(key) - Date.parse(s.quiz.lastDay)) / 86400000) : 0;
  const run = ok ? (prev === 1 || prev === 0 ? s.quiz.run : 0) + 1 : 0;
  return { ...s, quiz: { answers: { ...s.quiz.answers, [key]: pick }, correct: s.quiz.correct + (ok ? 1 : 0), total: s.quiz.total + 1, run, lastDay: key } };
}

// ───────────── Ваш тиждень ─────────────

export interface WeekStats { days: { key: string; n: number }[]; total: number; prev: number; best: { key: string; n: number } | null; active: number }
export function weekStats(activity: Record<string, number>, now: Date): WeekStats {
  const at = (back: number): string => dayKeyOf(new Date(now.getTime() - back * 86400000));
  const days = Array.from({ length: 7 }, (_, i) => { const key = at(6 - i); return { key, n: activity[key] || 0 }; });
  const prev = Array.from({ length: 7 }, (_, i) => activity[at(7 + i)] || 0).reduce((a, b) => a + b, 0);
  const total = days.reduce((a, d) => a + d.n, 0);
  const best = days.reduce<{ key: string; n: number } | null>((b, d) => (d.n > (b?.n ?? 0) ? d : b), null);
  return { days, total, prev, best, active: days.filter((d) => d.n > 0).length };
}

// ───────────── Найближчі цілі й звання ─────────────

export interface Stats { lessons: number; tasks: number; streak: number; activeDays: number; level: number; courses: number; coursesDone: number; items: number; quiz: number; quests: number }
export interface Goal { id: string; e: string; t: string; stat: keyof Stats; steps: readonly number[]; unit: (n: number) => string }
const pl = (n: number, a: string, b: string, c: string): string => { const m = n % 100, k = n % 10; return m > 10 && m < 15 ? c : k === 1 ? a : k >= 2 && k <= 4 ? b : c; };

/** Ряди віх: кожна лінія дає наступну ще не взяту позначку */
export const GOALS: readonly Goal[] = [
  { id: "lessons", e: "📘", t: "уроків пройдено", stat: "lessons", steps: [1, 10, 25, 50, 100, 200, 400], unit: (n) => pl(n, "урок", "уроки", "уроків") },
  { id: "tasks", e: "⚡", t: "завдань розв'язано", stat: "tasks", steps: [1, 5, 10, 25, 50, 100, 200], unit: (n) => pl(n, "завдання", "завдання", "завдань") },
  { id: "streak", e: "🔥", t: "днів серії", stat: "streak", steps: [3, 7, 14, 30, 60, 100], unit: (n) => pl(n, "день", "дні", "днів") },
  { id: "days", e: "📅", t: "активних днів", stat: "activeDays", steps: [5, 15, 30, 60, 100, 180], unit: (n) => pl(n, "день", "дні", "днів") },
  { id: "level", e: "⭐", t: "рівень", stat: "level", steps: [3, 5, 8, 10, 15, 20, 30], unit: () => "рівень" },
  { id: "courses", e: "🧭", t: "курсів розпочато", stat: "courses", steps: [2, 3, 5, 8, 12], unit: (n) => pl(n, "курс", "курси", "курсів") },
  { id: "done", e: "🏁", t: "курсів завершено", stat: "coursesDone", steps: [1, 2, 3, 5], unit: (n) => pl(n, "курс", "курси", "курсів") },
  { id: "items", e: "🎁", t: "предметів у колекції", stat: "items", steps: [3, 8, 15, 25, 36], unit: (n) => pl(n, "предмет", "предмети", "предметів") },
  { id: "quiz", e: "🧠", t: "правильних відповідей у виклику дня", stat: "quiz", steps: [3, 10, 25, 50, 100], unit: (n) => pl(n, "відповідь", "відповіді", "відповідей") },
  { id: "quests", e: "🗺️", t: "квестів тижня виконано", stat: "quests", steps: [1, 3, 6, 12, 25], unit: (n) => pl(n, "квест", "квести", "квестів") },
];

export interface GoalView { id: string; e: string; t: string; cur: number; goal: number; left: number; pct: number; unit: string; got: number; of: number }
/** Для кожної лінії: наступна непройдена позначка, скільки лишилось і який відсоток шляху від попередньої позначки до цієї */
export function goalViews(s: Stats): GoalView[] {
  return GOALS.map((g) => {
    const cur = s[g.stat], i = g.steps.findIndex((x) => cur < x), got = i < 0 ? g.steps.length : i;
    if (i < 0) return { id: g.id, e: g.e, t: g.t, cur, goal: g.steps[g.steps.length - 1], left: 0, pct: 100, unit: g.unit(0), got, of: g.steps.length };
    const from = i ? g.steps[i - 1] : 0, goal = g.steps[i];
    return { id: g.id, e: g.e, t: g.t, cur, goal, left: goal - cur, pct: Math.round(((cur - from) / (goal - from)) * 100), unit: g.unit(goal - cur), got, of: g.steps.length };
  });
}
/** Найближчі: найвищий відсоток, а при рівності найменше «залишилось»; лінії без нових позначок не показуємо */
export const nearestGoals = (s: Stats, n = 4): GoalView[] => goalViews(s).filter((g) => g.left > 0).sort((a, b) => b.pct - a.pct || a.left - b.left).slice(0, n);

export const RANKS: readonly { from: number; t: string; e: string }[] = [
  { from: 1, t: "Новачок", e: "🌱" }, { from: 3, t: "Допитливий", e: "🔎" }, { from: 5, t: "Кодер", e: "⌨️" }, { from: 8, t: "Практик", e: "🛠️" },
  { from: 12, t: "Майстер", e: "🎓" }, { from: 16, t: "Архітектор", e: "🏛️" }, { from: 20, t: "Легенда", e: "👑" },
];
export function rankOf(level: number): { cur: (typeof RANKS)[number]; next: (typeof RANKS)[number] | null; toNext: number } {
  let i = 0;
  for (let k = 0; k < RANKS.length; k++) if (level >= RANKS[k].from) i = k;
  const next = RANKS[i + 1] ?? null;
  return { cur: RANKS[i], next, toNext: next ? next.from - level : 0 };
}

/** Найдовша серія днів підряд за історією активності */
export function longestRun(activity: Record<string, number>): number {
  const days = Object.keys(activity).filter((k) => activity[k] > 0).sort();
  let best = 0, run = 0, prev = NaN;
  for (const k of days) { const t = Date.parse(k) / 86400000; run = t - prev === 1 ? run + 1 : 1; prev = t; best = Math.max(best, run); }
  return best;
}
