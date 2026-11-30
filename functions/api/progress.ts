// GET /api/progress — список пройдених уроків і розв'язаних завдань; POST — відмітити / зняти відмітку (lessonIds: ["python/3"])
import { blockedFor, blockedResponse } from "../../lib/course-block.ts";
import type { Env } from "../../lib/env.ts";
import { bumpStreak, currentUser, effectiveStreak, json, sameOrigin } from "../../lib/session.ts";

const ID = /^[a-z]{2,12}\/[1-9]\d{0,2}$/;

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const u = await currentUser(request, env);
  if (!u) return json({ error: "unauthorized" }, 401);
  const { results } = await env.DB.prepare("SELECT lesson_id FROM user_progress WHERE user_id = ?1").bind(u.id).all<{ lesson_id: string }>();
  // Розв'язані завдання: за ними клієнт сам відмічає пройдені уроки, тож урок і завдання не розходяться між пристроями
  const passed = await env.DB.prepare("SELECT DISTINCT task_id FROM task_submissions WHERE user_id = ?1 AND is_passed = 1").bind(u.id).all<{ task_id: string }>();
  return json({ lessonIds: results.map((r) => r.lesson_id), taskIds: passed.results.map((r) => r.task_id) });
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  const u = await currentUser(request, env);
  if (!u) return json({ error: "unauthorized" }, 401);

  let body: { lessonIds?: unknown; done?: unknown; sync?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ error: "bad_request" }, 400);
  }
  const ids = Array.isArray(body.lessonIds) ? [...new Set<unknown>(body.lessonIds)] : [];
  if (!ids.length || ids.length > 200 || ids.some((x) => typeof x !== "string" || !ID.test(x))) return json({ error: "bad_request" }, 400);

  const blocked = await blockedFor(env, u, (ids as string[]).map((x) => x.split("/")[0]));
  if (blocked) return blockedResponse(blocked);

  const list = JSON.stringify(ids);
  if (body.done === false) {
    await env.DB.prepare("DELETE FROM user_progress WHERE user_id = ?1 AND lesson_id IN (SELECT value FROM json_each(?2))").bind(u.id, list).run();
    return json({ ok: true, streak: effectiveStreak(u) });
  }

  await env.DB.prepare("INSERT OR IGNORE INTO user_progress (user_id, lesson_id) SELECT ?1, value FROM json_each(?2)").bind(u.id, list).run();
  // Первинна синхронізація локального прогресу (sync) не вважається новою активністю
  if (body.sync === true) return json({ ok: true, streak: effectiveStreak(u) });

  const streak = bumpStreak(u);
  await env.DB.prepare("UPDATE users SET streak_count = ?1, last_active_at = CURRENT_TIMESTAMP WHERE id = ?2").bind(streak, u.id).run();
  return json({ ok: true, streak, streakToday: true });
};
