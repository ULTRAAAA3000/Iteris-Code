// «Кодер-візитка» в кабінеті: картка з рангом, рівнем і показниками, яку можна завантажити як PNG і поділитися.
// Малюється на canvas у браузері; дані беруться з кабінету й зі стану колекції, нічого не надсилається на сервер.
import { itemsOwned, rankOf } from "./return-logic.ts";
import { load, type BaseStats } from "./return-ui.ts";
import { escA, pl, store } from "./util.ts";

export interface Biz { title?: string; name: string; rank: string; e: string; level: number; streak: number; lessons: number; tasks: number; items: number; days: number }

export function bizData(name: string, b: BaseStats, items: number, title = ""): Biz {
  const r = rankOf(b.level).cur;
  return { ...(title ? { title } : {}), name: name || "Користувач", rank: r.t, e: r.e, level: b.level, streak: b.streak, lessons: b.lessons, tasks: b.tasks, items, days: b.activeDays };
}

const cells = (x: Biz): [string, string][] => [[String(x.level), "рівень"], [String(x.streak), pl(x.streak, "день серії", "дні серії", "днів серії")], [String(x.lessons), pl(x.lessons, "урок", "уроки", "уроків")], [String(x.tasks), pl(x.tasks, "завдання", "завдання", "завдань")], [String(x.items), "предметів"], [String(x.days), pl(x.days, "активний день", "активні дні", "активних днів")]];

export function bizCard(name: string, b: BaseStats, uid: string): string {
  const t = store.get<unknown>("ic-season-title-" + uid, ""), x = bizData(name, b, itemsOwned(load(uid)), typeof t === "string" ? t.slice(0, 30) : "");
  return `<section class="card biz-card" data-biz='${escA(JSON.stringify(x))}' aria-label="Кодер-візитка">
    <h3>Кодер-візитка</h3>
    <div class="biz-prev"><div class="biz-top"><span class="biz-e" aria-hidden="true">${x.e}</span><div><b>${escA(x.name)}</b><span>${escA(x.title ? x.title + " · " : "")}${escA(x.rank)} · iteris-code.org</span></div></div>
      <ul class="biz-grid">${cells(x).map(([n, t]) => `<li><b>${escA(n)}</b><span>${escA(t)}</span></li>`).join("")}</ul></div>
    <p class="dash-muted">Збережіть картинку й поділіться прогресом з друзями.</p>
    <button type="button" class="btn small" data-biz-dl>Завантажити PNG</button></section>`;
}

/** Малює картку 1200×630 і віддає як PNG */
export function drawBiz(x: Biz): HTMLCanvasElement {
  const W = 1200, H = 630, c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d");
  if (!g) return c;
  const F = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
  g.fillStyle = "#FFF8E7"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#1A1A1A"; g.fillRect(40, 40, W - 80, H - 80);
  g.fillStyle = "#FFFFFF"; g.fillRect(32, 32, W - 80, H - 80);
  g.strokeStyle = "#1A1A1A"; g.lineWidth = 6; g.strokeRect(32, 32, W - 80, H - 80);
  g.fillStyle = "#FFD23F"; g.fillRect(32, 32, W - 80, 14);
  g.fillStyle = "#1A1A1A"; g.textBaseline = "alphabetic";
  g.font = `700 22px ${F}`; g.fillText("ITERIS CODE · КОДЕР-ВІЗИТКА", 84, 110);
  g.font = `64px ${F}`; g.fillText(x.e, 84, 210);
  g.font = `800 64px ${F}`; g.fillText(x.name.length > 22 ? x.name.slice(0, 21) + "…" : x.name, 180, 205);
  g.font = `600 30px ${F}`; g.fillStyle = "#555"; g.fillText(`${x.title ? x.title + " · " : ""}${x.rank} · рівень ${x.level}`, 182, 250);
  const cl = cells(x);
  cl.forEach(([n, t], i) => {
    const col = i % 3, row = Math.floor(i / 3), px = 84 + col * 350, py = 290 + row * 128;
    g.fillStyle = row ? "#E8F6EC" : "#FFF3C4"; g.fillRect(px, py, 320, 108);
    g.strokeStyle = "#1A1A1A"; g.lineWidth = 3; g.strokeRect(px, py, 320, 108);
    g.fillStyle = "#1A1A1A"; g.font = `800 54px ${F}`; g.fillText(n, px + 20, py + 62);
    g.font = `600 24px ${F}`; g.fillStyle = "#444"; g.fillText(t, px + 20, py + 94);
  });
  g.fillStyle = "#1A1A1A"; g.font = `700 24px ${F}`; g.fillText("iteris-code.org", 84, H - 56);
  return c;
}

export function mountBiz(): void {
  const root = document.querySelector<HTMLElement>("[data-biz]");
  const btn = root?.querySelector<HTMLButtonElement>("[data-biz-dl]");
  if (!root || !btn || btn.dataset.ready) return;
  btn.dataset.ready = "1";
  btn.addEventListener("click", () => {
    let x: Biz;
    try { x = JSON.parse(root.dataset.biz || "{}") as Biz; } catch { return; }
    drawBiz(x).toBlob((b) => {
      if (!b) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(b); a.download = "iteris-code-card.png";
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }, "image/png");
  });
}

/** Оновлює титул на готовій візитці (виклик із картки сезону) */
export function setBizTitle(title: string): void {
  const root = document.querySelector<HTMLElement>("[data-biz]");
  if (!root) return;
  try { const x = JSON.parse(root.dataset.biz || "{}") as Biz; if (title) x.title = title.slice(0, 30); else delete x.title; root.dataset.biz = JSON.stringify(x);
    const sp = root.querySelector(".biz-top span"); if (sp) sp.textContent = `${x.title ? x.title + " · " : ""}${x.rank} · iteris-code.org`; } catch { /* зіпсований JSON: залишаємо як є */ }
}
