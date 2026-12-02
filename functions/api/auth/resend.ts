// POST /api/auth/resend — повторний лист для підтвердження пошти (для акаунтів, створених до введення підтвердження, або якщо лист не дійшов).
// Потрібні пошта й правильний пароль: так не можна ні засипати чужу скриньку листами, ні дізнатись, чи є акаунт. Відповідь завжди однакова.
import type { Env } from "../../../lib/env.ts";
import { allow, clientIp, issueToken, normEmail, readBody } from "../../../lib/auth.ts";
import { mailConfigured, sendMail, verifyMail } from "../../../lib/mail.ts";
import { dummyHash, verifyPassword } from "../../../lib/password.ts";
import { json, sameOrigin } from "../../../lib/session.ts";
import { verifyTurnstile } from "../../../lib/turnstile.ts";

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  if (!mailConfigured(env)) return json({ error: "not_configured" }, 503);

  const b = await readBody(request);
  const email = normEmail(b.email);
  if (!email) return json({ error: "invalid_email" }, 400);
  if (typeof b.password !== "string" || !b.password || b.password.length > 128) return json({ error: "invalid_credentials" }, 401);
  const ip = clientIp(request);
  if ((await verifyTurnstile(env, b.turnstile, ip)) !== "ok") return json({ error: "captcha_failed" }, 400);
  if (!(await allow(env, "resend-ip:" + (ip ?? "?"), 10, 3600)) || !(await allow(env, "mail:" + email, 5, 3600))) return json({ error: "too_many_requests" }, 429);

  const u = await env.DB.prepare("SELECT id, password_hash, email_verified FROM users WHERE lower(email) = ?1")
    .bind(email).first<{ id: string; password_hash: string | null; email_verified: number }>();
  const ok = await verifyPassword(b.password, u?.password_hash ?? (await dummyHash()));
  if (u && u.password_hash && ok && !u.email_verified) {
    const m = verifyMail(new URL(request.url).origin + "/#/verify/" + (await issueToken(env, u.id, "verify")));
    if (!(await sendMail(env, email, m.subject, m.text, undefined, m.html))) return json({ error: "mail_failed" }, 502);
  }
  return json({ ok: true });
};
