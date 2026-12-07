// Сезонний трек («Зимовий марафон») і інсайти навчання: чиста логіка без DOM. Бали рахуються з історії активності, сервер не потрібен.
import { dayKeyOf, dayNum } from "./return-logic.ts";

export interface Reward { tier: number; e: string; t: string; title?: string }
export interface Season { id: string; name: string; start: string; end: string; rewards: readonly Reward[] }

const R = (tier: number, e: string, t: string, title?: string): Reward => ({ tier, e, t, ...(title ? { title } : {}) });
export const WINTER: Season = {
  id: "winter-2026", name: "Зимовий марафон", start: "2026-12-01", end: "2027-01-31",
  rewards: [R(1, "❄️", "Сніжинка", "Сніжинка"), R(2, "🧣", "Теплий шарф"), R(3, "☃️", "Сніговик"), R(4, "🎿", "Лижня"), R(5, "🎄", "Ялинка", "Зимовий кодер"),
    R(6, "🎁", "Подарунок"), R(7, "🕯️", "Свічка"), R(8, "🛷", "Санки"), R(9, "🧤", "Рукавиці"), R(10, "⛄", "Снігова фортеця", "Сніговий інженер"),
    R(11, "🍊", "Мандарин"), R(12, "🔔", "Дзвіночок"), R(13, "🦌", "Олень"), R(14, "🌟", "Зірка"), R(15, "🧊", "Кришталь", "Кришталевий кодер"),
    R(16, "🏔️", "Вершина"), R(17, "🎆", "Феєрверк"), R(18, "🥂", "Тост"), R(19, "🌌", "Полярне сяйво"), R(20, "👑", "Корона зими", "Володар зими")],
};
export const SEASONS: readonly Season[] = [WINTER];
export const POINTS_PER_ACTION = 10, POINTS_PER_ACTIVE_DAY = 20;

/** Скільки балів потрібно, щоб відкрити рівень `i` (1-based): росте плавно, останній (20-й) = 2900 */
export const tierCost = (i: number): number => 50 * i + 5 * i * (i - 1);
export const tierCount = (s: Season): number => s.rewards.length;

const dayMs = (k: string): number => Date.parse(k + "T00:00:00Z");
/** Сезон, що йде зараз; інакше найближчий майбутній; інакше останній завершений */
export function seasonOf(now: Date, list: readonly Season[] = SEASONS): { season: Season; state: "upcoming" | "active" | "ended" } {
  const t = now.getTime();
  const active = list.find((s) => t >= dayMs(s.start) && t < dayMs(s.end) + 86400000);
  if (active) return { season: active, state: "active" };
  const next = list.filter((s) => dayMs(s.start) > t).sort((a, b) => dayMs(a.start) - dayMs(b.start))[0];
  if (next) return { season: next, state: "upcoming" };
  return { season: [...list].sort((a, b) => dayMs(b.end) - dayMs(a.end))[0], state: "ended" };
}

/** Бали сезону: 10 за дію + 20 за кожен активний день; рахуються лише дні всередині сезону */
export function seasonPoints(activity: Record<string, number>, s: Season): number {
  let p = 0;
  for (const [k, n] of Object.entries(activity)) {
    if (!(n > 0) || k < s.start || k > s.end) continue;
    p += Math.floor(n) * POINTS_PER_ACTION + POINTS_PER_ACTIVE_DAY;
  }
  return p;
}

export interface Progress { tier: number; points: number; next: number | null; need: number; pct: number; done: boolean }
export function progressOf(points: number, s: Season): Progress {
  const n = tierCount(s); let tier = 0;
  while (tier < n && points >= tierCost(tier + 1)) tier++;
  if (tier >= n) return { tier, points, next: null, need: 0, pct: 100, done: true };
  const from = tier ? tierCost(tier) : 0, to = tierCost(tier + 1);
  return { tier, points, next: to, need: to - points, pct: Math.round(((points - from) / (to - from)) * 100), done: false };
}

export const daysLeft = (s: Season, now: Date): number => Math.max(0, Math.floor((dayMs(s.end) - dayNum(now) * 86400000) / 86400000) + 1);
/** Скільки балів на день у середньому потрібно, щоб встигнути на 20-й рівень до кінця сезону (0, якщо вже все або час вийшов) */
export function pacePerDay(points: number, s: Season, now: Date): number {
  const left = daysLeft(s, now), last = tierCost(tierCount(s));
  return left > 0 && points < last ? Math.ceil((last - points) / left) : 0;
}
export const unlockedTitles = (s: Season, tier: number): string[] => s.rewards.filter((r) => r.title && r.tier <= tier).map((r) => r.title as string);
export const validTitle = (s: Season, tier: number, t: unknown): string => (typeof t === "string" && unlockedTitles(s, tier).includes(t) ? t : "");

/* ---------- Інсайти навчання ---------- */
export interface Insights { empty: boolean; weekdays: number[]; best: number | null; last30: number; prev30: number; trend: number | null; activeDays30: number; avgPerActive: number }
export const WEEKDAYS = ["Понеділок", "Вівторок", "Середа", "Четвер", "Пʼятниця", "Субота", "Неділя"] as const;
/** День тижня за UTC: 0 = понеділок */
export const weekdayOf = (key: string): number => (new Date(key + "T00:00:00Z").getUTCDay() + 6) % 7;

export function insights(activity: Record<string, number>, now: Date): Insights {
  const at = (back: number): string => dayKeyOf(new Date(now.getTime() - back * 86400000));
  const weekdays = [0, 0, 0, 0, 0, 0, 0];
  let last30 = 0, prev30 = 0, activeDays30 = 0;
  for (let b = 0; b < 90; b++) {
    const k = at(b), n = activity[k] > 0 ? Math.floor(activity[k]) : 0;
    weekdays[weekdayOf(k)] += n;
    if (b < 30) { last30 += n; if (n) activeDays30++; } else if (b < 60) prev30 += n;
  }
  const total = weekdays.reduce((a, b) => a + b, 0), top = Math.max(...weekdays);
  return { empty: total === 0, weekdays, best: top > 0 ? weekdays.indexOf(top) : null, last30, prev30, trend: prev30 > 0 ? Math.round(((last30 - prev30) / prev30) * 100) : null, activeDays30, avgPerActive: activeDays30 ? Math.round((last30 / activeDays30) * 10) / 10 : 0 };
}
