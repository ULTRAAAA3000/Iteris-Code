import type { Env } from "./env.ts";
import { mailConfigured } from "./mail.ts";
import { deleteStatements } from "../functions/api/account.ts";
import { bannerById } from "../src/data/banners.ts";
import { setCourseBlock, setSetting } from "./settings.ts";

export type ActResult = { ok: true; count?: number } | { ok: false; error: string; status: number };

const fail = (error: string, status = 400): ActResult => ({ ok: false, error, status });
const str = (v: unknown, max: number): string => (typeof v === "string" ? v.trim().slice(0, max) : "");
const int = (v: unknown): number | null => (typeof v === "number" && Number.isInteger(v) ? v : null);
export const owners = (env: Pick<Env, "ADMIN_EMAILS">): string[] => (env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);

export async function logAction(db: D1Database, adminId: string, action: string, target: string, detail = ""): Promise<void> {
  await db.prepare("INSERT INTO admin_log (id, admin_id, action, target, detail) VALUES (?1, ?2, ?3, ?4, ?5)")
    .bind(crypto.randomUUID(), adminId, action, target.slice(0, 200), detail.slice(0, 300)).run();
}

const USER_ACTIONS = new Set(["block", "unblock", "logout", "verify", "pro", "xp", "reset", "delete", "banner_grant", "banner_revoke"]);
const GUARDED = new Set(["block", "logout", "reset", "delete"]);

export async function applyAction(env: Env, adminId: string, b: Record<string, unknown>): Promise<ActResult> {
  const db = env.DB;
  const action = str(b.action, 30);

  if (action === "support_done" || action === "support_open") {
    const id = str(b.id, 80);
    if (!id) return fail("bad_request");
    if (!(await db.prepare("SELECT 1 AS x FROM support_messages WHERE id = ?1").bind(id).first())) return fail("not_found", 404);
    await db.prepare(action === "support_done" ? "INSERT OR IGNORE INTO support_done (message_id) VALUES (?1)" : "DELETE FROM support_done WHERE message_id = ?1").bind(id).run();
    await logAction(db, adminId, action, id);
    return { ok: true };
  }

  if (action === "report_hide" || action === "report_dismiss") {
    const nick = str(b.nick, 30).toLowerCase();
    if (!/^[a-z][a-z0-9_]{2,19}$/.test(nick)) return fail("bad_request");
    await db.prepare(action === "report_hide" ? "UPDATE users SET profile_public = 0 WHERE nick = ?1" : "DELETE FROM reports WHERE nick = ?1").bind(nick).run();
    await logAction(db, adminId, action, nick);
    return { ok: true };
  }

  if (action === "signups_close" || action === "signups_open") {
    await setSetting(db, "signups_closed", action === "signups_close" ? "1" : null);
    await logAction(db, adminId, action, "site");
    return { ok: true };
  }

  if (action === "course_block" || action === "course_unblock") {
    const course = str(b.course, 13).toLowerCase();
    if (!/^[a-z]{1,12}$/.test(course)) return fail("bad_request");
    const reason = str(b.reason, 200);
    await setCourseBlock(db, course, action === "course_block" ? { reason, at: new Date().toISOString() } : null);
    await logAction(db, adminId, action, course, reason);
    return { ok: true };
  }

  if (action === "logout_all") {
    await db.prepare("UPDATE users SET session_ver = COALESCE(session_ver, 0) + 1").run();
    await logAction(db, adminId, action, "all");
    return { ok: true };
  }

  if (action === "purge_unverified") {
    const days = int(b.days);
    if (days === null || days < 7 || days > 365) return fail("bad_request");
    const stale = (await db.prepare(
      `SELECT id, email FROM users WHERE password_hash IS NOT NULL AND email_verified = 0 AND created_at < datetime('now', ?1)
         AND id NOT IN (SELECT user_id FROM user_progress) AND id NOT IN (SELECT user_id FROM task_submissions) LIMIT 200`).bind(`-${days} days`).all<{ id: string; email: string }>()).results ?? [];
    const skip = owners(env);
    let count = 0;
    for (const u of stale) {
      if (skip.includes(u.email.toLowerCase()) || u.id === adminId) continue;
      await db.batch(await deleteStatements(env, u.id));
      count++;
    }
    await logAction(db, adminId, action, "unverified", `${days} днів, видалено ${count}`);
    return { ok: true, count };
  }

  if (!USER_ACTIONS.has(action)) return fail("bad_request");
  const email = str(b.email, 200).toLowerCase();
  const u = await db.prepare("SELECT id, email FROM users WHERE lower(email) = ?1").bind(email).first<{ id: string; email: string }>();
  if (!u) return fail("not_found", 404);
  if (GUARDED.has(action) && (u.id === adminId || owners(env).includes(u.email.toLowerCase()))) return fail("protected", 403);

  let detail = "";
  if (action === "block") await db.prepare("UPDATE users SET blocked = 1, profile_public = 0, session_ver = COALESCE(session_ver, 0) + 1 WHERE id = ?1").bind(u.id).run();
  else if (action === "unblock") await db.prepare("UPDATE users SET blocked = 0 WHERE id = ?1").bind(u.id).run();
  else if (action === "logout") await db.prepare("UPDATE users SET session_ver = COALESCE(session_ver, 0) + 1 WHERE id = ?1").bind(u.id).run();
  else if (action === "verify") await db.prepare("UPDATE users SET email_verified = 1 WHERE id = ?1").bind(u.id).run();
  else if (action === "pro") {
    const days = int(b.days);
    if (days === null || days < 0 || days > 3650) return fail("bad_request");
    detail = String(days);
    await db.prepare(days === 0 ? "UPDATE users SET is_pro = 0, pro_until = NULL WHERE id = ?1" : "UPDATE users SET is_pro = 1, pro_until = datetime('now', ?2) WHERE id = ?1").bind(...(days === 0 ? [u.id] : [u.id, `+${days} days`])).run();
  } else if (action === "xp") {
    const amount = int(b.amount);
    if (amount === null || amount === 0 || Math.abs(amount) > 1000) return fail("bad_request");
    detail = String(amount);
    await db.prepare("INSERT INTO xp_events (user_id, amount, reason, ref) VALUES (?1, ?2, 'admin', ?3)").bind(u.id, amount, crypto.randomUUID()).run();
  } else if (action === "banner_grant" || action === "banner_revoke") {
    const id = str(b.banner, 30);
    if (!bannerById(id)) return fail("bad_request");
    detail = id;
    if (action === "banner_grant") await db.prepare("INSERT OR IGNORE INTO user_banners (user_id, banner_id, source) VALUES (?1, ?2, 'admin')").bind(u.id, id).run();
    else await db.batch([
      db.prepare("DELETE FROM user_banners WHERE user_id = ?1 AND banner_id = ?2").bind(u.id, id),
      db.prepare("UPDATE users SET banner_id = NULL WHERE id = ?1 AND banner_id = ?2").bind(u.id, id),   // знятий банер не лишається вибраним
    ]);
  } else if (action === "reset") {
    const course = str(b.course, 21).toLowerCase();
    if (!/^[a-z0-9+#-]{1,20}$/.test(course)) return fail("bad_request");
    detail = course;
    await db.batch([
      db.prepare("DELETE FROM user_progress WHERE user_id = ?1 AND lesson_id LIKE ?2 || '/%'").bind(u.id, course),
      db.prepare("DELETE FROM xp_events WHERE user_id = ?1 AND reason = 'lesson' AND ref LIKE ?2 || '/%'").bind(u.id, course),
    ]);
  } else if (action === "delete") {
    if (str(b.confirm, 200).toLowerCase() !== u.email.toLowerCase()) return fail("confirm_required");
    await db.batch(await deleteStatements(env, u.id));
  }
  await logAction(db, adminId, action, u.email, detail);
  return { ok: true };
}

export interface SupportItem { id: string; name: string | null; email: string; topic: string; message: string; at: string | null; registered: boolean; done: boolean }

export async function supportList(db: D1Database, status: string, offset: number): Promise<{ open: number; items: SupportItem[] }> {
  const st = ["open", "done", "all"].includes(status) ? status : "open";
  const rows = (await db.prepare(
    `SELECT m.id AS id, m.name AS name, m.email AS email, m.topic AS topic, substr(m.message, 1, 1500) AS message, m.created_at AS at,
            m.user_id IS NOT NULL AS registered, d.message_id IS NOT NULL AS done
     FROM support_messages m LEFT JOIN support_done d ON d.message_id = m.id
     WHERE ?1 = 'all' OR (?1 = 'open' AND d.message_id IS NULL) OR (?1 = 'done' AND d.message_id IS NOT NULL)
     ORDER BY m.created_at DESC, m.id LIMIT 100 OFFSET ?2`).bind(st, Math.max(0, offset)).all<Omit<SupportItem, "registered" | "done"> & { registered: number; done: number }>()).results ?? [];
  const open = (await db.prepare("SELECT COUNT(*) AS n FROM support_messages m WHERE NOT EXISTS (SELECT 1 FROM support_done d WHERE d.message_id = m.id)").first<{ n: number }>())?.n ?? 0;
  return { open, items: rows.map((r) => ({ ...r, registered: !!r.registered, done: !!r.done })) };
}

export interface ReportItem { nick: string; count: number; reasons: string; at: string | null; email: string | null; isPublic: boolean }

export async function reportsList(db: D1Database): Promise<ReportItem[]> {
  const rows = (await db.prepare(
    `SELECT r.nick AS nick, COUNT(*) AS count, group_concat(DISTINCT r.reason) AS reasons, MAX(r.created_at) AS at, u.email AS email, COALESCE(u.profile_public, 0) AS pub
     FROM reports r LEFT JOIN users u ON u.nick = r.nick GROUP BY r.nick ORDER BY MAX(r.created_at) DESC LIMIT 100`).all<Omit<ReportItem, "isPublic"> & { pub: number }>()).results ?? [];
  return rows.map(({ pub, ...r }) => ({ ...r, isPublic: pub === 1 }));
}

export interface SystemInfo {
  counts: Record<string, number>;
  flags: Record<string, boolean>;
  log: { action: string; target: string; detail: string | null; at: string | null; admin: string | null }[];
}

const COUNTED = ["users", "user_progress", "task_submissions", "xp_events", "support_messages", "reports", "payment_events", "admin_log"] as const;

export async function systemInfo(env: Env): Promise<SystemInfo> {
  const db = env.DB;
  const counts: Record<string, number> = {};
  for (const t of COUNTED) counts[t] = (await db.prepare(`SELECT COUNT(*) AS n FROM ${t}`).first<{ n: number }>())?.n ?? 0;
  counts.blocked = (await db.prepare("SELECT COUNT(*) AS n FROM users WHERE blocked = 1").first<{ n: number }>())?.n ?? 0;
  counts.pro = (await db.prepare("SELECT COUNT(*) AS n FROM users WHERE is_pro = 1").first<{ n: number }>())?.n ?? 0;
  const log = (await db.prepare(
    "SELECT l.action AS action, l.target AS target, l.detail AS detail, l.created_at AS at, a.email AS admin FROM admin_log l LEFT JOIN users a ON a.id = l.admin_id ORDER BY l.created_at DESC, l.rowid DESC LIMIT 50").all<SystemInfo["log"][number]>()).results ?? [];
  return {
    counts,
    flags: {
      mail: mailConfigured(env), turnstile: Boolean(env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET_KEY), google: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
      github: Boolean(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET), billing: Boolean(env.LEMONSQUEEZY_WEBHOOK_SECRET && env.LEMONSQUEEZY_CHECKOUT_URL),
      supportEmail: Boolean(env.SUPPORT_EMAIL), searchConsole: Boolean(env.GSC_CLIENT_EMAIL && env.GSC_PRIVATE_KEY && env.GSC_SITE), adminEmails: owners(env).length > 0,
    },
    log,
  };
}
