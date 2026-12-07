// Запрошення друзів: у кожного свій код (?ref=КОД). Коли друг реєструється й відкриває сайт за посиланням, запрошувач автоматично отримує банер «desk».
import type { Env } from "./env.ts";

export const REF_RE = /^[a-z0-9]{8}$/;
const MAX_INVITES = 100;        // стеля за запрошувачем: захист від накрутки
const FRESH_DAYS = 7;           // прийняти код можна лише на свіжому акаунті

const makeCode = (): string => {
  const b = crypto.getRandomValues(new Uint8Array(8));
  return [...b].map((x) => "abcdefghjkmnpqrstuvwxyz23456789"[x % 31]).join("");
};

/** Код запрошення користувача (створюється при першому запиті) і скільки друзів прийшло */
export async function inviteInfo(env: Pick<Env, "DB">, userId: string): Promise<{ code: string; count: number }> {
  let code = (await env.DB.prepare("SELECT ref_code FROM users WHERE id = ?1").bind(userId).first<{ ref_code: string | null }>())?.ref_code ?? "";
  for (let i = 0; !code && i < 5; i++) {
    const c = makeCode();
    try {
      await env.DB.prepare("UPDATE users SET ref_code = ?1 WHERE id = ?2 AND ref_code IS NULL").bind(c, userId).run();
    } catch { continue; }   // збіг коду з чужим: пробуємо інший
    code = (await env.DB.prepare("SELECT ref_code FROM users WHERE id = ?1").bind(userId).first<{ ref_code: string | null }>())?.ref_code ?? "";
  }
  const count = (await env.DB.prepare("SELECT COUNT(*) AS n FROM users WHERE invited_by = ?1").bind(userId).first<{ n: number }>())?.n ?? 0;
  return { code, count };
}

export type ClaimResult = "ok" | "bad_code" | "self" | "already" | "too_old" | "limit";

/** Друг прийшов за кодом: фіксуємо запрошувача (один раз) і видаємо йому банер */
export async function claimInvite(env: Pick<Env, "DB">, userId: string, code: unknown): Promise<ClaimResult> {
  const c = typeof code === "string" ? code.toLowerCase() : "";
  if (!REF_RE.test(c)) return "bad_code";
  const inviter = await env.DB.prepare("SELECT id FROM users WHERE ref_code = ?1").bind(c).first<{ id: string }>();
  if (!inviter) return "bad_code";
  if (inviter.id === userId) return "self";
  const me = await env.DB.prepare("SELECT invited_by, created_at FROM users WHERE id = ?1").bind(userId).first<{ invited_by: string | null; created_at: string | null }>();
  if (!me || me.invited_by) return "already";
  const t = me.created_at ? Date.parse(String(me.created_at).replace(" ", "T") + "Z") : NaN;
  if (!(Date.now() - t < FRESH_DAYS * 864e5)) return "too_old";
  const n = (await env.DB.prepare("SELECT COUNT(*) AS n FROM users WHERE invited_by = ?1").bind(inviter.id).first<{ n: number }>())?.n ?? 0;
  if (n >= MAX_INVITES) return "limit";
  const r = await env.DB.prepare("UPDATE users SET invited_by = ?1 WHERE id = ?2 AND invited_by IS NULL").bind(inviter.id, userId).run();
  if (!r.meta?.changes) return "already";
  await env.DB.prepare("INSERT OR IGNORE INTO user_banners (user_id, banner_id, source) VALUES (?1, 'desk', 'invite')").bind(inviter.id).run();
  return "ok";
}
