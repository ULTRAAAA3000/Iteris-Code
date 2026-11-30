export async function getSetting(db: D1Database, key: string): Promise<string | null> {
  try {
    return (await db.prepare("SELECT value FROM site_settings WHERE key = ?1").bind(key).first<{ value: string }>())?.value ?? null;
  } catch {
    return null;
  }
}

export async function setSetting(db: D1Database, key: string, value: string | null): Promise<void> {
  if (value === null) await db.prepare("DELETE FROM site_settings WHERE key = ?1").bind(key).run();
  else await db.prepare("INSERT INTO site_settings (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP").bind(key, value).run();
}

export const signupsClosed = async (db: D1Database): Promise<boolean> => (await getSetting(db, "signups_closed")) === "1";

export interface CourseBlock { reason: string; at: string }

export async function blockedCourses(db: D1Database): Promise<Record<string, CourseBlock>> {
  try {
    const raw = JSON.parse((await getSetting(db, "blocked_courses")) ?? "{}") as Record<string, Partial<CourseBlock>>;
    const out: Record<string, CourseBlock> = {};
    for (const [k, v] of Object.entries(raw)) if (/^[a-z]{1,12}$/.test(k) && v && typeof v === "object") out[k] = { reason: String(v.reason ?? "").slice(0, 200), at: String(v.at ?? "") };
    return out;
  } catch {
    return {};
  }
}

export async function setCourseBlock(db: D1Database, course: string, block: CourseBlock | null): Promise<void> {
  const all = await blockedCourses(db);
  if (block) all[course] = block; else delete all[course];
  await setSetting(db, "blocked_courses", Object.keys(all).length ? JSON.stringify(all) : null);
}
