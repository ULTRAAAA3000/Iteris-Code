import type { Env } from "./env.ts";
import { frameById } from "../src/data/frames.ts";
import { idolById } from "../src/data/idols.ts";
import { weekStart } from "../src/data/quests.ts";

export interface BoardRow { rank: number; nick: string; avatarId: string | null; frame: string | null; xp: number; me: boolean }
export interface Board { top: BoardRow[]; myXp: number; myRank: number | null; players: number }

export async function weeklyBoard(env: Pick<Env, "DB">, userId: string, now = Date.now()): Promise<Board> {
  const week = weekStart(now);
  const [top, all] = (await env.DB.batch<Record<string, string | number | null>>([
    env.DB.prepare(`SELECT u.id, u.nick, u.avatar_id, u.frame_id, SUM(e.amount) AS xp FROM xp_events e JOIN users u ON u.id = e.user_id
      WHERE date(e.created_at) >= ?1 AND u.profile_public = 1 AND u.nick IS NOT NULL AND COALESCE(u.blocked, 0) = 0
      GROUP BY u.id ORDER BY xp DESC, u.nick LIMIT 5`).bind(week),
    env.DB.prepare("SELECT user_id, SUM(amount) AS xp FROM xp_events WHERE date(created_at) >= ?1 GROUP BY user_id").bind(week),
  ])).map((r) => r.results);
  const mine = all.find((r) => r.user_id === userId);
  const myXp = Number(mine?.xp ?? 0);
  return {
    top: top.map((r, i) => ({
      rank: i + 1,
      nick: String(r.nick),
      avatarId: idolById(r.avatar_id) ? String(r.avatar_id) : null,
      frame: frameById(r.frame_id) ? String(r.frame_id) : null,
      xp: Number(r.xp),
      me: r.id === userId,
    })),
    myXp,
    myRank: myXp > 0 ? all.filter((r) => Number(r.xp) > myXp).length + 1 : null,
    players: all.filter((r) => Number(r.xp) > 0).length,
  };
}
