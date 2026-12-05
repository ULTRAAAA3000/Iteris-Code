// Картки кабінету: «Зимовий марафон» (сезонний трек із нагородами й титулами) та «Інсайти» (звички навчання за активністю).
import { setBizTitle } from "./card-ui.ts";
import { daysLeft, insights, pacePerDay, progressOf, seasonOf, seasonPoints, unlockedTitles, validTitle, WEEKDAYS } from "./season-logic.ts";
import { escA, pl, store } from "./util.ts";

export const titleKey = (uid: string): string => "ic-season-title-" + uid;
const fmtDate = (k: string): string => new Date(k + "T00:00:00Z").toLocaleDateString("uk-UA", { day: "numeric", month: "long", timeZone: "UTC" });

export function seasonCard(activity: Record<string, number>, uid: string, now: Date = new Date()): string {
  const { season: s, state } = seasonOf(now), pts = state === "upcoming" ? 0 : seasonPoints(activity, s), pr = progressOf(pts, s);
  const chosen = validTitle(s, pr.tier, store.get<unknown>(titleKey(uid), ""));
  const left = daysLeft(s, now), pace = state === "active" ? pacePerDay(pts, s, now) : 0;
  const status = state === "upcoming" ? `Стартує ${fmtDate(s.start)}. Готуйтеся: бали рахуються з першого дня.`
    : state === "ended" ? `Сезон завершено: ${pts} балів, відкрито ${pr.tier} з ${s.rewards.length} нагород.`
    : pr.done ? `Ви відкрили всі ${s.rewards.length} нагород. Ви справжній володар зими!`
    : `До кінця сезону ${left} ${pl(left, "день", "дні", "днів")}. Щоб відкрити все, потрібно ≈${pace} ${pl(pace, "бал", "бали", "балів")} на день.`;
  const track = s.rewards.map((r) => `<li class="sz-t${r.tier <= pr.tier ? " got" : r.tier === pr.tier + 1 ? " next" : ""}"${r.tier <= pr.tier ? "" : ` aria-label="Рівень ${r.tier}: ${escA(r.t)}, закрито"`}><span class="sz-e" aria-hidden="true">${r.tier <= pr.tier ? r.e : "🔒"}</span><b>${r.tier}</b><small>${escA(r.t)}</small>${r.title ? `<i class="sz-ttl">титул</i>` : ""}</li>`).join("");
  const titles = unlockedTitles(s, pr.tier);
  const tb = titles.length ? `<div class="sz-titles" role="group" aria-label="Титул на візитці"><span class="dash-muted">Титул на візитці:</span>${titles.map((t) => `<button type="button" class="sz-ttl-btn" data-title="${escA(t)}" aria-pressed="${t === chosen}">${escA(t)}</button>`).join("")}</div>` : "";
  return `<section class="card season-card" data-season="${escA(s.id)}" data-tier="${pr.tier}" aria-label="${escA(s.name)}">
    <div class="sz-head"><h3>🏆 ${escA(s.name)}</h3><span class="sz-pts"><b>${pts}</b> ${pl(pts, "бал", "бали", "балів")}</span></div>
    <p class="sz-status">${status}</p>
    <div class="sz-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pr.pct}" aria-label="Прогрес до наступного рівня"><i style="width:${pr.pct}%"></i></div>
    <p class="sz-next dash-muted">${pr.done ? "Максимальний рівень" : `Рівень ${pr.tier} з ${s.rewards.length} · ще ${pr.need} ${pl(pr.need, "бал", "бали", "балів")} до рівня ${pr.tier + 1}`}</p>
    <ol class="sz-track">${track}</ol>${tb}
    <p class="sz-how dash-muted">10 балів за кожну дію (урок чи завдання) і 20 за кожен активний день. Бали рахуються автоматично.</p></section>`;
}

export function mountSeason(uid: string): void {
  const root = document.querySelector<HTMLElement>("[data-season]");
  if (!root || root.dataset.ready) return;
  root.dataset.ready = "1";
  const apply = (t: string): void => { store.set(titleKey(uid), t); root.querySelectorAll<HTMLElement>("[data-title]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.title === t && t !== ""))); setBizTitle(t); };
  root.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("[data-title]"); if (!b) return;
    apply(b.getAttribute("aria-pressed") === "true" ? "" : b.dataset.title ?? "");
  });
}

export function insightsCard(activity: Record<string, number>, now: Date = new Date()): string {
  const x = insights(activity, now);
  if (x.empty) return `<section class="card ins-card"><h3>Інсайти навчання</h3><p class="dash-muted">Тут зʼявляться ваші звички: найкращий день тижня, темп і тренд. Пройдіть кілька уроків, і ми порахуємо.</p></section>`;
  const max = Math.max(...x.weekdays, 1);
  const bars = x.weekdays.map((n, i) => `<li class="${i === x.best ? "top" : ""}"><span class="ins-v">${n}</span><i style="height:${Math.max(4, Math.round((n / max) * 100))}%"></i><small>${WEEKDAYS[i].slice(0, 2)}</small></li>`).join("");
  const tr = x.trend === null ? "" : x.trend > 0 ? `<span class="ins-up">↑ ${x.trend}%</span>` : x.trend < 0 ? `<span class="ins-down">↓ ${Math.abs(x.trend)}%</span>` : `<span>без змін</span>`;
  return `<section class="card ins-card"><h3>Інсайти навчання</h3>
    <ul class="ins-bars" role="img" aria-label="Дії за днями тижня за 90 днів">${bars}</ul>
    <ul class="ins-facts">
      <li><b>${x.best === null ? "–" : WEEKDAYS[x.best]}</b><span>ваш найкращий день</span></li>
      <li><b>${x.activeDays30} з 30</b><span>активних днів</span></li>
      <li><b>${x.avgPerActive}</b><span>дій за активний день</span></li>
      <li><b>${x.last30} ${tr}</b><span>дій за 30 днів${x.trend === null ? "" : " до попередніх 30"}</span></li>
    </ul></section>`;
}
