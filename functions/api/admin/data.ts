import type { Env } from "../../../lib/env.ts";
import { adminUser } from "../../../lib/admin.ts";
import { activityData, billingData, coursesData, lessonsData } from "../../../lib/admin-data.ts";
import { securityData } from "../../../lib/admin-security.ts";
import { trafficData } from "../../../lib/gsc.ts";
import { json } from "../../../lib/session.ts";

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await adminUser(request, env))) return json({ error: "not_found" }, 404);
  const kind = new URL(request.url).searchParams.get("kind");
  if (kind === "activity") return json(await activityData(env.DB));
  if (kind === "billing") return json(await billingData(env.DB));
  if (kind === "lessons") return json(await lessonsData(env.DB));
  if (kind === "courses") return json(await coursesData(env.DB));
  if (kind === "security") return json(await securityData(env));
  if (kind === "traffic") return json(await trafficData(env));
  return json({ error: "bad_request" }, 400);
};
