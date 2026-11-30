import { isProActive } from "./session.ts";
import { TASKS } from "../content/tasks/index.ts";
import { blockedCourses, type CourseBlock } from "./settings.ts";

export interface ActivityData {
  signups: { email: string; name: string | null; at: string | null; method: "password" | "social" }[];
  recent: { kind: "lesson" | "task"; email: string; ref: string; ok: boolean; at: string | null }[];
}

export async function activityData(db: D1Database): Promise<ActivityData> {
  const all = async <T>(sql: string): Promise<T[]> => (await db.prepare(sql).all<T>()).results ?? [];
  const signups = await all<{ email: string; name: string | null; at: string | null; pw: number }>(
    "SELECT email, name, created_at AS at, CASE WHEN password_hash IS NULL THEN 0 ELSE 1 END AS pw FROM users ORDER BY created_at DESC, email LIMIT 20");
  const lessons = await all<{ email: string; ref: string; at: string | null }>(
    "SELECT u.email AS email, p.lesson_id AS ref, p.completed_at AS at FROM user_progress p JOIN users u ON u.id = p.user_id ORDER BY p.completed_at DESC LIMIT 25");
  const tasks = await all<{ email: string; ref: string; ok: number; at: string | null }>(
    "SELECT u.email AS email, s.task_id AS ref, s.is_passed AS ok, s.created_at AS at FROM task_submissions s JOIN users u ON u.id = s.user_id ORDER BY s.created_at DESC LIMIT 25");
  const recent = [
    ...lessons.map((r) => ({ kind: "lesson" as const, email: r.email, ref: r.ref, ok: true, at: r.at })),
    ...tasks.map((r) => ({ kind: "task" as const, email: r.email, ref: r.ref, ok: r.ok === 1, at: r.at })),
  ].sort((a, b) => String(b.at ?? "").localeCompare(String(a.at ?? ""))).slice(0, 40);
  return { signups: signups.map((r) => ({ email: r.email, name: r.name, at: r.at, method: r.pw ? "password" : "social" })), recent };
}

export interface BillingData {
  active: number;
  pro: { email: string; until: string | null; active: boolean; subscription: boolean }[];
  events: { name: string | null; provider: string; email: string | null; at: string | null }[];
  byEvent: { name: string; count: number }[];
}

export async function billingData(db: D1Database): Promise<BillingData> {
  const all = async <T>(sql: string): Promise<T[]> => (await db.prepare(sql).all<T>()).results ?? [];
  const rows = await all<{ email: string; is_pro: number; pro_until: string | null; sub: number }>(
    "SELECT email, is_pro, pro_until, subscription_id IS NOT NULL AS sub FROM users WHERE is_pro = 1 ORDER BY pro_until IS NULL, pro_until LIMIT 200");
  const pro = rows.map((r) => ({ email: r.email, until: r.pro_until, active: isProActive(r), subscription: r.sub === 1 }));
  return {
    active: pro.filter((p) => p.active).length,
    pro,
    events: await all("SELECT p.event_name AS name, p.provider AS provider, u.email AS email, p.created_at AS at FROM payment_events p LEFT JOIN users u ON u.id = p.user_id ORDER BY p.created_at DESC, p.rowid DESC LIMIT 50"),
    byEvent: await all("SELECT COALESCE(event_name, '—') AS name, COUNT(*) AS count FROM payment_events GROUP BY event_name ORDER BY count DESC"),
  };
}

export interface CourseDrop { course: string; first: number; last: number; maxLesson: number; drops: { lesson: number; lost: number }[] }
export interface LessonsData { courses: CourseDrop[] }

export async function lessonsData(db: D1Database): Promise<LessonsData> {
  const rows = (await db.prepare("SELECT lesson_id AS id, COUNT(*) AS n FROM user_progress WHERE instr(lesson_id, '/') > 1 GROUP BY lesson_id").all<{ id: string; n: number }>()).results ?? [];
  const byCourse = new Map<string, Map<number, number>>();
  for (const r of rows) {
    const [course, num] = [r.id.slice(0, r.id.indexOf("/")), Number(r.id.slice(r.id.indexOf("/") + 1))];
    if (!Number.isInteger(num) || num < 1) continue;
    if (!byCourse.has(course)) byCourse.set(course, new Map());
    byCourse.get(course)!.set(num, r.n);
  }
  const courses = [...byCourse].map(([course, m]) => {
    const maxLesson = Math.max(...m.keys());
    const drops: { lesson: number; lost: number }[] = [];
    for (let i = 1; i < maxLesson; i++) {
      const lost = (m.get(i) ?? 0) - (m.get(i + 1) ?? 0);
      if (lost > 0) drops.push({ lesson: i, lost });
    }
    drops.sort((a, b) => b.lost - a.lost || a.lesson - b.lesson);
    return { course, first: m.get(1) ?? 0, last: m.get(maxLesson) ?? 0, maxLesson, drops: drops.slice(0, 5) };
  }).sort((a, b) => b.first - a.first || a.course.localeCompare(b.course));
  return { courses };
}

export interface CourseTime { course: string; users: number; events: number; minutes: number; minutes30: number }
export interface CoursesData { courses: CourseTime[]; blocked: Record<string, CourseBlock>; gapMinutes: number }

const GAP_MINUTES = 30;
const TASK_COURSE = JSON.stringify(Object.fromEntries(TASKS.map((t) => [t.id, t.lesson.split("/")[0]])));

export async function coursesData(db: D1Database): Promise<CoursesData> {
  const rows = (await db.prepare(
    `WITH tmap AS (SELECT key AS task_id, value AS course FROM json_each(?1)),
     ev AS (
       SELECT user_id, substr(lesson_id, 1, instr(lesson_id, '/') - 1) AS course, completed_at AS at FROM user_progress WHERE instr(lesson_id, '/') > 1
       UNION ALL
       SELECT s.user_id, m.course, s.created_at FROM task_submissions s JOIN tmap m ON m.task_id = s.task_id
     ),
     gap AS (
       SELECT user_id, course, at, (julianday(at) - julianday(LAG(at) OVER (PARTITION BY user_id ORDER BY at))) * 1440 AS min FROM ev WHERE at IS NOT NULL
     )
     SELECT course, COUNT(DISTINCT user_id) AS users, COUNT(*) AS events,
            COALESCE(SUM(CASE WHEN min IS NOT NULL AND min <= ?2 THEN min ELSE 0 END), 0) AS minutes,
            COALESCE(SUM(CASE WHEN min IS NOT NULL AND min <= ?2 AND at > datetime('now', '-30 day') THEN min ELSE 0 END), 0) AS minutes30
     FROM gap GROUP BY course ORDER BY minutes DESC, course`).bind(TASK_COURSE, GAP_MINUTES).all<CourseTime>()).results ?? [];
  return { courses: rows.map((r) => ({ ...r, minutes: Math.round(r.minutes), minutes30: Math.round(r.minutes30) })), blocked: await blockedCourses(db), gapMinutes: GAP_MINUTES };
}
