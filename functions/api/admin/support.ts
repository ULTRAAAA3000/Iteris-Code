import type { Env } from "../../../lib/env.ts";
import { adminUser } from "../../../lib/admin.ts";
import { supportList } from "../../../lib/admin-ops.ts";
import { json } from "../../../lib/session.ts";

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await adminUser(request, env))) return json({ error: "not_found" }, 404);
  const p = new URL(request.url).searchParams;
  return json(await supportList(env.DB, p.get("status") ?? "open", Number(p.get("offset")) || 0));
};
