import type { Env } from "../../../lib/env.ts";
import { adminUser } from "../../../lib/admin.ts";
import { applyAction } from "../../../lib/admin-ops.ts";
import { json, sameOrigin } from "../../../lib/session.ts";

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const a = await adminUser(request, env);
  if (!a) return json({ error: "not_found" }, 404);
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  let b: Record<string, unknown>;
  try { b = (await request.json()) as Record<string, unknown>; } catch { return json({ error: "bad_request" }, 400); }
  const r = await applyAction(env, a.id, b && typeof b === "object" ? b : {});
  return r.ok ? json({ ok: true, count: r.count }) : json({ error: r.error }, r.status);
};
