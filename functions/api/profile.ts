// GET  /api/profile — свої налаштування публічного профілю
// POST /api/profile — змінити героя-аватарку, біо, відкритість і (один раз) нікнейм
import type { Env } from "../../lib/env.ts";
import { buildProfile, checkBio, checkNick } from "../../lib/profile.ts";
import { currentUser, json, sameOrigin } from "../../lib/session.ts";
import { bannerById } from "../../src/data/banners.ts";
import { frameById } from "../../src/data/frames.ts";
import { idolById } from "../../src/data/idols.ts";

interface Row { id: string; nick: string; avatar_id: string | null; bio: string | null; created_at: string | null; streak_count: number; last_active_at: string | null; profile_public: number; frame_id: string | null; banner_id: string | null }

const mine = async (env: Env, id: string) => {
  const r = await env.DB.prepare("SELECT id, COALESCE(nick, '') AS nick, avatar_id, bio, created_at, streak_count, last_active_at, profile_public, frame_id, banner_id FROM users WHERE id = ?1").bind(id).first<Row>();
  const p = r ? await buildProfile(env, r) : null;
  return { nick: r?.nick || null, avatarId: idolById(r?.avatar_id) ? r?.avatar_id : null, frameId: p?.frame ?? null, frames: p?.frames ?? [], bannerId: p?.banner ?? null, banners: p?.banners ?? [], bio: r?.bio ?? "", public: !!r?.profile_public };
};

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const u = await currentUser(request, env);
  if (!u) return json({ error: "unauthorized" }, 401);
  return json(await mine(env, u.id));
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  const u = await currentUser(request, env);
  if (!u) return json({ error: "unauthorized" }, 401);

  let b: { nick?: unknown; avatarId?: unknown; frameId?: unknown; bannerId?: unknown; bio?: unknown; public?: unknown };
  try {
    b = (await request.json()) as typeof b;
  } catch {
    return json({ error: "bad_request" }, 400);
  }
  if (!b || typeof b !== "object") return json({ error: "bad_request" }, 400);

  const cur = await mine(env, u.id);
  const set: string[] = [], vals: unknown[] = [];
  const add = (col: string, v: unknown): void => { vals.push(v); set.push(`${col} = ?${vals.length}`); };

  if (b.avatarId !== undefined) {
    if (b.avatarId !== null && !idolById(b.avatarId)) return json({ error: "avatar_invalid" }, 400);
    add("avatar_id", b.avatarId);
  }
  if (b.frameId !== undefined) {
    if (b.frameId !== null && !frameById(b.frameId)) return json({ error: "frame_invalid" }, 400);
    if (b.frameId !== null && !cur.frames.includes(b.frameId as string)) return json({ error: "frame_locked" }, 403);
    add("frame_id", b.frameId);
  }
  if (b.bannerId !== undefined) {
    if (b.bannerId !== null && !bannerById(b.bannerId)) return json({ error: "banner_invalid" }, 400);
    if (b.bannerId !== null && !cur.banners.includes(b.bannerId as string)) return json({ error: "banner_locked" }, 403);
    add("banner_id", b.bannerId);
  }
  if (b.bio !== undefined) {
    const c = checkBio(b.bio);
    if (!c.ok) return json({ error: c.error }, 400);
    add("bio", c.bio);
  }
  // Нікнейм задається один раз: повторне збереження того самого нікнейма не вважається зміною
  let newNick: string | null = null;
  if (b.nick !== undefined && b.nick !== null && b.nick !== "") {
    const c = checkNick(b.nick);
    if (!c.ok) return json({ error: c.error }, 400);
    if (cur.nick && cur.nick !== c.nick) return json({ error: "nick_locked" }, 409);
    if (!cur.nick) { newNick = c.nick; add("nick", c.nick); }
  }
  if (b.public !== undefined) {
    if (typeof b.public !== "boolean") return json({ error: "bad_request" }, 400);
    if (b.public && !cur.nick && !newNick) return json({ error: "nick_required" }, 409);
    add("profile_public", b.public ? 1 : 0);
  }
  if (!set.length) return json({ ok: true, profile: cur });

  try {
    // Умова nick IS NULL в самому запиті: навіть при гонці двох запитів нікнейм не буде змінено вдруге
    const guard = newNick ? " AND nick IS NULL" : "";
    vals.push(u.id);
    const r = await env.DB.prepare(`UPDATE users SET ${set.join(", ")} WHERE id = ?${vals.length}${guard}`).bind(...vals).run();
    if (newNick && !r.meta?.changes) return json({ error: "nick_locked" }, 409);
  } catch (e) {
    if (/unique|constraint/i.test(String((e as Error)?.message ?? e))) return json({ error: "nick_taken" }, 409);
    throw e;
  }
  return json({ ok: true, profile: await mine(env, u.id) });
};
