export interface QuestDef { id: string; title: string; goal: number; xp: number; kind: "lessons" | "tasks" | "days" }

export const QUEST_POOL: readonly QuestDef[] = [
  { id: "lessons5", title: "Пройдіть 5 уроків із завданнями", goal: 5, xp: 40, kind: "lessons" },
  { id: "lessons10", title: "Пройдіть 10 уроків із завданнями", goal: 10, xp: 80, kind: "lessons" },
  { id: "tasks3", title: "Розв'яжіть 3 завдання", goal: 3, xp: 50, kind: "tasks" },
  { id: "tasks6", title: "Розв'яжіть 6 завдань", goal: 6, xp: 90, kind: "tasks" },
  { id: "days3", title: "Навчайтесь 3 різні дні", goal: 3, xp: 40, kind: "days" },
  { id: "days5", title: "Навчайтесь 5 різних днів", goal: 5, xp: 70, kind: "days" },
];

const DAY = 86400000;

export function weekStart(now: number): string {
  const d = new Date(Math.floor(now / DAY) * DAY);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

export function weekEnd(start: string): string {
  return new Date(Date.parse(start) + 7 * DAY).toISOString().slice(0, 10);
}

export function questsOfWeek(start: string): QuestDef[] {
  const n = Math.floor(Date.parse(start) / (7 * DAY));
  return [0, 2, 4].map((o) => QUEST_POOL[(n + o) % QUEST_POOL.length]);
}
