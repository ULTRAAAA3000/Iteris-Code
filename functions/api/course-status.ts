// GET /api/course-status — які курси тимчасово закриті й чому. Для живого оновлення плашки в браузері
import type { Env } from "../../lib/env.ts";
import { json } from "../../lib/session.ts";
import { blockedCourses } from "../../lib/settings.ts";

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const blocked = Object.fromEntries(Object.entries(await blockedCourses(env.DB)).map(([k, v]) => [k, v.reason]));
  return json({ blocked });
};
