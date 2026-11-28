import type { Env } from "../../../lib/env.ts";
import { adminUser } from "../../../lib/admin.ts";
import { reportsList } from "../../../lib/admin-ops.ts";
import { json } from "../../../lib/session.ts";

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await adminUser(request, env))) return json({ error: "not_found" }, 404);
  return json({ items: await reportsList(env.DB) });
};
