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
