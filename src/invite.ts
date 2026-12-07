// Посилання-запрошення ?ref=КОД: код запам'ятовуємо, а коли друг увійшов в акаунт, повідомляємо сервер (він сам видасть банер запрошувачу)
import { getUser, post } from "./auth.ts";
import { ui } from "./ui.ts";

const KEY = "ic_ref", RE = /^[a-z0-9]{8}$/;

export function rememberRef(): void {
  try {
    const c = new URLSearchParams(location.search).get("ref")?.toLowerCase() ?? "";
    if (RE.test(c)) localStorage.setItem(KEY, c);
  } catch { /* сховище недоступне: приватне вікно */ }
}

let busy = false;
export async function claimRef(): Promise<void> {
  if (busy || !getUser()) return;
  let c = "";
  try { c = localStorage.getItem(KEY) ?? ""; } catch { return; }
  if (!RE.test(c)) return;
  busy = true;
  const r = await post<{ ok?: boolean; reason?: string }>("/api/invite", { code: c });
  busy = false;
  if (r.ok || r.status === 400 || r.status === 403) { try { localStorage.removeItem(KEY); } catch { /* ігноруємо */ } }   // відповідь отримано: код більше не потрібен
}

ui.authListeners.add(() => { void claimRef(); });
