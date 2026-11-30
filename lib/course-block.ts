import type { Env, UserRow } from "./env.ts";
import { isAdmin } from "./admin.ts";
import { blockedCourses } from "./settings.ts";

export const courseOfLesson = (lesson: unknown): string => (typeof lesson === "string" ? lesson.split("/")[0] : "");

export async function blockedFor(env: Env, user: UserRow, courses: Iterable<string>): Promise<{ course: string; reason: string } | null> {
  const blocked = await blockedCourses(env.DB);
  for (const course of courses) {
    if (Object.hasOwn(blocked, course) && !(await isAdmin(env, user.id))) return { course, reason: blocked[course].reason };
  }
  return null;
}

export const blockedResponse = (b: { course: string; reason: string }): Response =>
  new Response(JSON.stringify({ error: "course_blocked", course: b.course, reason: b.reason }), { status: 423, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
