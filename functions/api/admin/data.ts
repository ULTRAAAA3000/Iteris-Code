import type { Env } from "../../../lib/env.ts";
import { adminUser } from "../../../lib/admin.ts";
import { activityData, billingData, lessonsData } from "../../../lib/admin-data.ts";
import { json } from "../../../lib/session.ts";

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await adminUser(request, env))) return json({ error: "not_found" }, 404);
  const kind = new URL(request.url).searchParams.get("kind");
  if (kind === "activity") return json(await activityData(env.DB));
  if (kind === "billing") return json(await billingData(env.DB));
  if (kind === "lessons") return json(await lessonsData(env.DB));
  return json({ error: "bad_request" }, 400);
};
