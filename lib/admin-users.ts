// Список акаунтів для закритої сторінки /admin: пошта, ім'я, нік, дати, спосіб входу.
// Це персональні дані, тому функцію викликає лише /api/admin/users після isAdmin (інакше 404). Хеш пароля й токени назовні не йдуть.

export interface AdminUser {
  email: string;
  name: string | null;
  nick: string | null;
  createdAt: string | null;
  lastActiveAt: string | null;
  /** «password» — вхід за поштою й паролем; «social» — Google/GitHub (пошту підтвердив провайдер) */
  method: "password" | "social";
  verified: boolean;
  /** Мови, які людина обрала в онбордингу, і рівень (null: онбординг не проходила) */
  courses: string[];
  level: string | null;
  /** Скільки уроків пройдено в кожному курсі (де є прогрес), найбільші першими */
  progress: { course: string; lessons: number }[];
  xp: number;
  lessons: number;
  tasks: number;
  blocked: boolean;
}
export interface AdminUsersPage { total: number; users: AdminUser[] }

import { parseCourses } from "./stats.ts";
import { buildProfile } from "./profile.ts";

export const USERS_PAGE = 50;
const MAX_PAGE = 100;

/** Спецсимволи LIKE (% _ \) у пошуку шукаємо як звичайні літери */
const likeEscape = (s: string): string => s.replace(/[\\%_]/g, (c) => "\\" + c);

interface Row {
  id: string; email: string; name: string | null; nick: string | null; createdAt: string | null; lastActiveAt: string | null;
  hasPassword: number; verified: number | null;
  courses: string | null; level: string | null; xp: number; lessons: number; tasks: number; blocked: number | null;
}

export async function listUsers(db: D1Database, opts: { q?: string; course?: string; status?: string; offset?: number; limit?: number } = {}): Promise<AdminUsersPage> {
  const q = (opts.q ?? "").trim().slice(0, 100);
  const limit = Math.min(MAX_PAGE, Math.max(1, Math.floor(opts.limit ?? USERS_PAGE)));
  const offset = Math.max(0, Math.floor(opts.offset ?? 0));
  const like = `%${likeEscape(q)}%`;
  const course = (opts.course ?? "").trim().slice(0, 20).replace(/[^a-z0-9+#-]/gi, "");
  const status = ["pro", "blocked", "unverified", "inactive"].includes(opts.status ?? "") ? opts.status! : "";
  const where = "(?1 = '' OR email LIKE ?2 ESCAPE '\\' OR name LIKE ?2 ESCAPE '\\' OR nick LIKE ?2 ESCAPE '\\')"
    + " AND (?3 = '' OR id IN (SELECT user_id FROM user_onboarding WHERE courses LIKE '%\"' || ?3 || '\"%')"
    + " OR id IN (SELECT user_id FROM user_progress WHERE lesson_id LIKE ?3 || '/%'))"
    + " AND (?4 = '' OR (?4 = 'pro' AND is_pro = 1) OR (?4 = 'blocked' AND blocked = 1) OR (?4 = 'unverified' AND email_verified = 0)"
    + " OR (?4 = 'inactive' AND (last_active_at IS NULL OR last_active_at < datetime('now', '-30 day'))))";

  const total = (await db.prepare(`SELECT COUNT(*) AS n FROM users WHERE ${where}`).bind(q, like, course, status).first<{ n: number }>())?.n ?? 0;
  const rows = await db.prepare(
    `SELECT u.id AS id, u.email AS email, u.name AS name, u.nick AS nick, u.created_at AS createdAt, u.last_active_at AS lastActiveAt,
            CASE WHEN u.password_hash IS NULL THEN 0 ELSE 1 END AS hasPassword, u.email_verified AS verified, u.blocked AS blocked,
            (SELECT courses FROM user_onboarding o WHERE o.user_id = u.id) AS courses,
            (SELECT level FROM user_onboarding o WHERE o.user_id = u.id) AS level,
            COALESCE((SELECT SUM(amount) FROM xp_events x WHERE x.user_id = u.id), 0) AS xp,
            (SELECT COUNT(*) FROM user_progress p WHERE p.user_id = u.id) AS lessons,
            (SELECT COUNT(*) FROM xp_events x WHERE x.user_id = u.id AND x.reason = 'task') AS tasks
     FROM users u WHERE ${where.replace(/\b(email|name|nick|id)\b/g, "u.$1")} ORDER BY u.created_at DESC, u.email LIMIT ?5 OFFSET ?6`
  ).bind(q, like, course, status, limit, offset).all<Row>();

  const list = rows.results ?? [];
  const progress = new Map<string, { course: string; lessons: number }[]>();
  if (list.length) {
    const marks = list.map((_, i) => `?${i + 1}`).join(",");
    const per = await db.prepare(
      `SELECT user_id AS id, substr(lesson_id, 1, instr(lesson_id, '/') - 1) AS course, COUNT(*) AS lessons
       FROM user_progress WHERE user_id IN (${marks}) AND instr(lesson_id, '/') > 1 GROUP BY user_id, course ORDER BY lessons DESC`
    ).bind(...list.map((r) => r.id)).all<{ id: string; course: string; lessons: number }>();
    for (const r of per.results ?? []) progress.set(r.id, [...(progress.get(r.id) ?? []), { course: r.course, lessons: r.lessons }]);
  }

  return {
    total,
    users: list.map((r) => ({
      email: r.email, name: r.name, nick: r.nick, createdAt: r.createdAt, lastActiveAt: r.lastActiveAt,
      method: r.hasPassword ? "password" : "social",
      verified: r.hasPassword ? r.verified === 1 : true,
      blocked: r.blocked === 1,
      courses: parseCourses(r.courses), level: r.level, progress: progress.get(r.id) ?? [],
      xp: r.xp, lessons: r.lessons, tasks: r.tasks,
    })),
  };
}

export interface UserDetails extends AdminUser {
  goal: number | null;
  isPro: boolean;
  proUntil: string | null;
  /** Курси, де людина обрала просунутий рівень */
  advanced: string[];
  recentXp: { amount: number; reason: string; ref: string; at: string | null }[];
  recentTasks: { task: string; passed: boolean; at: string | null }[];
  support: { topic: string; message: string; at: string | null }[];
  /** Усі доступні людині банери (за цифрами + видані) і ті з них, що видано записом (подія або вручну) */
  banners: string[];
  bannersGiven: string[];
}

/** Картка одного акаунта: останні нарахування XP, відправки завдань (без коду) і звернення в підтримку. Пошук за точною поштою */
export async function userDetails(db: D1Database, email: string): Promise<UserDetails | null> {
  const mail = email.trim().toLowerCase().slice(0, 200);
  if (!mail) return null;
  const found = await db.prepare("SELECT id, is_pro, pro_until FROM users WHERE lower(email) = ?1").bind(mail).first<{ id: string; is_pro: number | null; pro_until: string | null }>();
  if (!found) return null;
  const page = await listUsers(db, { q: mail, limit: 5 });
  const base = page.users.find((u) => u.email.toLowerCase() === mail);
  if (!base) return null;
  const id = found.id;
  const all = async <T>(sql: string): Promise<T[]> => (await db.prepare(sql).bind(id).all<T>()).results ?? [];
  const pr = await db.prepare("SELECT streak_count, last_active_at FROM users WHERE id = ?1").bind(id).first<{ streak_count: number; last_active_at: string | null }>();
  const prof = await buildProfile({ DB: db }, { id, nick: "", avatar_id: null, bio: null, created_at: null, streak_count: pr?.streak_count ?? 0, last_active_at: pr?.last_active_at ?? null, profile_public: 0 });
  const goal = await db.prepare("SELECT daily_goal AS g FROM user_goals WHERE user_id = ?1").bind(id).first<{ g: number }>();
  return {
    ...base,
    goal: goal?.g ?? null,
    isPro: found.is_pro === 1,
    proUntil: found.pro_until,
    banners: prof.banners,
    bannersGiven: (await all<{ b: string }>("SELECT banner_id AS b FROM user_banners WHERE user_id = ?1")).map((r) => r.b),
    advanced: (await all<{ course: string }>("SELECT course FROM user_course_levels WHERE user_id = ?1 AND level = 'adv' ORDER BY course")).map((r) => r.course),
    recentXp: await all("SELECT amount, reason, ref, created_at AS at FROM xp_events WHERE user_id = ?1 ORDER BY created_at DESC, rowid DESC LIMIT 15"),
    recentTasks: (await all<{ task: string; passed: number; at: string | null }>("SELECT task_id AS task, is_passed AS passed, created_at AS at FROM task_submissions WHERE user_id = ?1 ORDER BY created_at DESC, rowid DESC LIMIT 15")).map((r) => ({ task: r.task, passed: r.passed === 1, at: r.at })),
    support: (await all<{ topic: string; message: string; at: string | null }>("SELECT topic, substr(message, 1, 300) AS message, created_at AS at FROM support_messages WHERE user_id = ?1 ORDER BY created_at DESC LIMIT 5")),
  };
}

/** Клітинка CSV: лапки подвоюємо, а текст, що починається з = + - @, робимо безпечним для Excel (захист від формул у чужому імені) */
export const csvCell = (v: unknown): string => {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export const CSV_HEADER = ["email", "name", "nick", "method", "verified", "chosen_courses", "level", "learning", "xp", "lessons", "tasks", "created_at", "last_active_at"];
export const csvRow = (u: AdminUser): string => [
  u.email, u.name, u.nick, u.method, u.verified ? 1 : 0, u.courses.join(" "), u.level, u.progress.map((p) => `${p.course}:${p.lessons}`).join(" "), u.xp, u.lessons, u.tasks, u.createdAt, u.lastActiveAt,
].map(csvCell).join(",");

/** Усі акаунти за поточним пошуком і фільтром (до 5000 рядків) у форматі CSV */
export async function usersCsv(db: D1Database, opts: { q?: string; course?: string; status?: string } = {}): Promise<string> {
  const lines = [CSV_HEADER.join(",")];
  for (let offset = 0; offset < 5000; offset += MAX_PAGE) {
    const page = await listUsers(db, { ...opts, offset, limit: MAX_PAGE });
    for (const u of page.users) lines.push(csvRow(u));
    if (offset + MAX_PAGE >= page.total) break;
  }
  return lines.join("\r\n") + "\r\n";
}
