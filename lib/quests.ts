import type { Env } from "./env.ts";
import { questsOfWeek, weekEnd, weekStart } from "../src/data/quests.ts";

export interface QuestState { id: string; title: string; goal: number; xp: number; progress: number; done: boolean }
export interface QuestsInfo { week: string; ends: string; quests: QuestState[]; completed: number }

export async function questsInfo(env: Pick<Env, "DB">, userId: string, now = Date.now()): Promise<QuestsInfo> {
  const week = weekStart(now), ends = weekEnd(week);
  const [lessons, tasks, total] = (await env.DB.batch<Record<string, string | number>>([
    env.DB.prepare("SELECT date(completed_at) AS d, lesson_id AS v FROM user_progress WHERE user_id = ?1 AND date(completed_at) >= ?2 AND date(completed_at) < ?3").bind(userId, week, ends),
    env.DB.prepare("SELECT DISTINCT date(created_at) AS d, task_id AS v FROM task_submissions WHERE user_id = ?1 AND is_passed = 1 AND date(created_at) >= ?2 AND date(created_at) < ?3").bind(userId, week, ends),
    env.DB.prepare("SELECT COUNT(*) AS n FROM xp_events WHERE user_id = ?1 AND reason = 'quest'").bind(userId),
  ])).map((r) => r.results);
  const days = new Set([...lessons, ...tasks].map((r) => String(r.d)));
  const count = { lessons: lessons.length, tasks: new Set(tasks.map((r) => String(r.v))).size, days: days.size };
  const quests = questsOfWeek(week).map((q) => {
    const progress = Math.min(q.goal, count[q.kind]);
    return { id: q.id, title: q.title, goal: q.goal, xp: q.xp, progress, done: progress >= q.goal };
  });
  return { week, ends, quests, completed: Number(total[0]?.n ?? 0) };
}

export const questEvents = (info: QuestsInfo) => info.quests.filter((q) => q.done).map((q) => ({ amount: q.xp, reason: "quest" as const, ref: `${info.week}:${q.id}` }));
