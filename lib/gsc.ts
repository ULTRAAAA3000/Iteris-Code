import type { Env } from "./env.ts";

export interface GscRow { key: string; clicks: number; impressions: number; ctr: number; position: number }
export type TrafficData =
  | { configured: false }
  | { configured: true; error: string }
  | {
      configured: true;
      range: { start: string; end: string };
      totals: { clicks: number; impressions: number; ctr: number; position: number };
      days: { date: string; clicks: number; impressions: number }[];
      queries: GscRow[];
      pages: GscRow[];
      countries: GscRow[];
    };

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";

const b64url = (data: ArrayBuffer | string): string => {
  const bytes = typeof data === "string" ? new TextEncoder().encode(data) : new Uint8Array(data);
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

async function signJwt(email: string, pem: string, nowSec: number): Promise<string> {
  const body = pem.replace(/\\n/g, "\n").replace(/-----[A-Z ]+-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(body), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const head = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64url(JSON.stringify({ iss: email, scope: SCOPE, aud: TOKEN_URL, iat: nowSec, exp: nowSec + 3600 }));
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(`${head}.${claim}`));
  return `${head}.${claim}.${b64url(sig)}`;
}

let cached: { token: string; until: number; email: string } | null = null;

async function accessToken(env: Env, nowSec: number): Promise<string> {
  if (cached && cached.email === env.GSC_CLIENT_EMAIL && cached.until > nowSec + 60) return cached.token;
  const jwt = await signJwt(env.GSC_CLIENT_EMAIL!, env.GSC_PRIVATE_KEY!, nowSec);
  const r = await fetch(TOKEN_URL, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: jwt }) });
  if (!r.ok) throw new Error("token_" + r.status);
  const j = (await r.json()) as { access_token?: string; expires_in?: number };
  if (!j.access_token) throw new Error("token_empty");
  cached = { token: j.access_token, until: nowSec + (j.expires_in ?? 3600), email: env.GSC_CLIENT_EMAIL! };
  return j.access_token;
}

const iso = (ms: number): string => new Date(ms).toISOString().slice(0, 10);

export const resetGscToken = (): void => { cached = null; };

export async function trafficData(env: Env, nowMs: number = Date.now()): Promise<TrafficData> {
  if (!env.GSC_CLIENT_EMAIL || !env.GSC_PRIVATE_KEY || !env.GSC_SITE) return { configured: false };
  const end = iso(nowMs - 3 * 86400_000);
  const start = iso(nowMs - 30 * 86400_000);
  try {
    const token = await accessToken(env, Math.floor(nowMs / 1000));
    const url = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(env.GSC_SITE)}/searchAnalytics/query`;
    const query = async (dimensions: string[], rowLimit: number): Promise<{ keys?: string[]; clicks: number; impressions: number; ctr: number; position: number }[]> => {
      const r = await fetch(url, { method: "POST", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify({ startDate: start, endDate: end, dimensions, rowLimit }) });
      if (!r.ok) throw new Error("query_" + r.status);
      return ((await r.json()) as { rows?: { keys?: string[]; clicks: number; impressions: number; ctr: number; position: number }[] }).rows ?? [];
    };
    const [total, days, queries, pages, countries] = await Promise.all([query([], 1), query(["date"], 40), query(["query"], 15), query(["page"], 15), query(["country"], 10)]);
    const rows = (list: typeof queries): GscRow[] => list.map((r) => ({ key: r.keys?.[0] ?? "", clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position }));
    const t = total[0];
    return {
      configured: true,
      range: { start, end },
      totals: { clicks: t?.clicks ?? 0, impressions: t?.impressions ?? 0, ctr: t?.ctr ?? 0, position: t?.position ?? 0 },
      days: days.map((d) => ({ date: d.keys?.[0] ?? "", clicks: d.clicks, impressions: d.impressions })).sort((a, b) => a.date.localeCompare(b.date)),
      queries: rows(queries), pages: rows(pages), countries: rows(countries),
    };
  } catch (e) {
    return { configured: true, error: e instanceof Error ? e.message.slice(0, 60) : "failed" };
  }
}
