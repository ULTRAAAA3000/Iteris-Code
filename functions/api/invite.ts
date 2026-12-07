// GET  /api/invite — свій код запрошення й кількість друзів
// POST /api/invite {code} — друг прийшов за посиланням ?ref=: запрошувач отримує банер
import type { Env } from "../../lib/env.ts";
import { allow, clientIp } from "../../lib/auth.ts";
import { claimInvite, inviteInfo } from "../../lib/invite.ts";
import { currentUser, json, sameOrigin } from "../../lib/session.ts";

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const u = await currentUser(request, env);
  if (!u) return json({ error: "unauthorized" }, 401);
  return json(await inviteInfo(env, u.id));
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  const u = await currentUser(request, env);
  if (!u) return json({ error: "unauthorized" }, 401);
  if (!(await allow(env, "invite:" + (clientIp(request) ?? u.id), 20, 3600))) return json({ error: "too_many_requests" }, 429);
  let b: { code?: unknown };
  try { b = (await request.json()) as typeof b; } catch { return json({ error: "bad_request" }, 400); }
  const r = await claimInvite(env, u.id, b?.code);
  return r === "ok" ? json({ ok: true }) : json({ ok: false, reason: r });
};
