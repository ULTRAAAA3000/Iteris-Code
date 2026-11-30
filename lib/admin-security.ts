import type { Env } from "./env.ts";
import { owners } from "./admin-ops.ts";
import { signupsClosed } from "./settings.ts";

export interface SecurityData {
  signupsClosed: boolean;
  throttle: { prefix: string; active: number; maxCount: number }[];
  signups: { hour: number; day: number };
  blocked: number;
  staleUnverified: number;
  owners: { email: string; exists: boolean; verified: boolean; hasPassword: boolean }[];
  sensitive: { action: string; target: string; detail: string | null; at: string | null; admin: string | null }[];
}

const SENSITIVE = ["course_block", "course_unblock", "block", "unblock", "delete", "logout_all", "purge_unverified", "signups_close", "signups_open", "pro", "xp"];

export async function securityData(env: Env): Promise<SecurityData> {
  const db = env.DB;
  const one = async (sql: string, ...p: unknown[]): Promise<number> => (await db.prepare(sql).bind(...p).first<{ n: number }>())?.n ?? 0;
  const throttle = (await db.prepare(
    "SELECT substr(key, 1, instr(key || ':', ':') - 1) AS prefix, COUNT(*) AS active, MAX(count) AS maxCount FROM auth_throttle WHERE reset_at > ?1 GROUP BY prefix ORDER BY active DESC")
    .bind(Math.floor(Date.now() / 1000)).all<SecurityData["throttle"][number]>()).results ?? [];
  const ownerRows: SecurityData["owners"] = [];
  for (const email of owners(env)) {
    const r = await db.prepare("SELECT email_verified AS v, password_hash IS NOT NULL AS pw FROM users WHERE lower(email) = ?1").bind(email).first<{ v: number; pw: number }>();
    ownerRows.push({ email, exists: !!r, verified: r?.v === 1, hasPassword: r?.pw === 1 });
  }
  const marks = SENSITIVE.map((_, i) => `?${i + 1}`).join(",");
  const sensitive = (await db.prepare(
    `SELECT l.action AS action, l.target AS target, l.detail AS detail, l.created_at AS at, a.email AS admin FROM admin_log l LEFT JOIN users a ON a.id = l.admin_id
     WHERE l.action IN (${marks}) ORDER BY l.created_at DESC, l.rowid DESC LIMIT 20`).bind(...SENSITIVE).all<SecurityData["sensitive"][number]>()).results ?? [];
  return {
    signupsClosed: await signupsClosed(db),
    throttle,
    signups: { hour: await one("SELECT COUNT(*) AS n FROM users WHERE created_at > datetime('now', '-1 hour')"), day: await one("SELECT COUNT(*) AS n FROM users WHERE created_at > datetime('now', '-1 day')") },
    blocked: await one("SELECT COUNT(*) AS n FROM users WHERE blocked = 1"),
    staleUnverified: await one("SELECT COUNT(*) AS n FROM users WHERE password_hash IS NOT NULL AND email_verified = 0 AND created_at < datetime('now', '-7 day') AND id NOT IN (SELECT user_id FROM user_progress)"),
    owners: ownerRows,
    sensitive,
  };
}
