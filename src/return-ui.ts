// Блоки «повернення» в кабінеті: скриня дня з колекцією, виклик дня, ваш тиждень, найближчі цілі.
// Стан скрині й вікторини зберігається в браузері (окремо для кожного акаунта), решта рахується з даних кабінету.
import { C } from "./data.ts";
import { eta, withCode } from "./cabinet.ts";
import { COLLECTION, RARITY } from "./return-data.ts";
import { answerQuiz, dayKeyOf, emptyState, itemsOwned, longestRun, nearestGoals, openChest, quizOfDay, rankOf, sanitize, weekStats, type RetState, type Stats } from "./return-logic.ts";
import type { DashboardData } from "./types.ts";
import { escA, pl, store } from "./util.ts";
import { levelInfo } from "./xp.ts";

const KEY = (uid: string): string => "ic-return-" + uid;
export const load = (uid: string): RetState => sanitize(store.get<unknown>(KEY(uid), null) ?? emptyState());
const save = (uid: string, s: RetState): void => store.set(KEY(uid), s);
const midnight = (now: Date): number => Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1) - now.getTime();
const WD = ["Нд", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"], WDF = ["неділя", "понеділок", "вівторок", "середа", "четвер", "пʼятниця", "субота"];
const RN = ["common", "rare", "epic", "legend"];

// ───────────── Скриня дня ─────────────

export function chestCard(uid: string, now: Date = new Date(), s: RetState = load(uid)): string {
  const key = dayKeyOf(now), open = s.chest.last === key, got = COLLECTION.find((c) => c.id === s.chest.item);
  const stage = open && got
    ? `<div class="chest-got r-${RN[got.r]}"><span class="chest-e" aria-hidden="true">${got.e}</span><b>${escA(got.n)}</b><small>${RARITY[got.r]}${s.chest.owned[got.id] === key ? " · новий!" : " · повтор"}</small></div>
       <p class="dash-muted chest-next">Нова скриня через ${eta(midnight(now))}. Завтра там може бути щось рідкісне.</p>`
    : `<button type="button" class="chest-btn" data-chest-open aria-label="Відкрити скриню дня"><span class="chest-e" aria-hidden="true">🎁</span><b>Відкрити скриню</b></button>
       <p class="dash-muted chest-next">Щодня один предмет для колекції${(s.chest.opens + 1) % 7 === 0 ? ". Ця скриня гарантує рідкісний або кращий предмет!" : ""}</p>`;
  const grid = COLLECTION.map((c, i) => s.chest.owned[c.id]
    ? `<li class="coll-i r-${RN[c.r]}" style="--i:${i}" title="${escA(c.n)} · ${RARITY[c.r]}"><span aria-hidden="true">${c.e}</span><span class="sr-only">${escA(c.n)}, ${RARITY[c.r]}</span></li>`
    : `<li class="coll-i off" style="--i:${i}" title="Ще не знайдено"><span aria-hidden="true">?</span><span class="sr-only">Ще не знайдено</span></li>`).join("");
  const toG = 7 - (s.chest.opens % 7);
  return `<section class="card chest-card${open ? " opened" : ""}" data-chest-card aria-label="Скриня дня"><h3>Скриня дня</h3>
    <div class="chest-stage" aria-live="polite">${stage}</div>
    <ol class="coll" aria-label="Колекція: ${itemsOwned(s)} з ${COLLECTION.length}">${grid}</ol>
    <p class="dash-muted coll-sum">Колекція: <b>${itemsOwned(s)}</b> з ${COLLECTION.length} · скринь відкрито: ${s.chest.opens}${toG === 7 ? "" : ` · гарантія за ${toG} ${pl(toG, "скриню", "скрині", "скринь")}`}</p></section>`;
}

// ───────────── Виклик дня ─────────────

export function quizCard(uid: string, now: Date = new Date(), s: RetState = load(uid)): string {
  const q = quizOfDay(now), key = dayKeyOf(now), picked = s.quiz.answers[key], done = picked !== undefined, c = C[q.lang];
  const opts = q.a.map((t, i) => {
    const cls = !done ? "" : i === q.c ? " ok" : i === picked ? " bad" : " dim";
    return `<li><button type="button" class="quiz-opt${cls}" data-quiz-pick="${i}"${done ? " disabled" : ""}><i aria-hidden="true">${"ABCD"[i]}</i><span>${withCode(t)}</span></button></li>`;
  }).join("");
  const verdict = done ? `<p class="quiz-why ${picked === q.c ? "ok" : "bad"}" role="status"><b>${picked === q.c ? "Правильно!" : "Не зовсім."}</b> ${withCode(q.why)}</p>
      <p class="dash-muted quiz-next">Нове питання через ${eta(midnight(now))}</p>` : `<p class="dash-muted quiz-next">Одне питання на день: відповідь не впливає на XP, це розминка.</p>`;
  return `<section class="card quiz-card" data-quiz-card aria-label="Виклик дня"><h3><span>Виклик дня</span><span class="quiz-lang" style="${c ? `--fc:${c.color}` : ""}">${escA(c ? c.name : "Програмування")}</span></h3>
    <p class="quiz-q">${withCode(q.q)}</p><ol class="quiz-opts">${opts}</ol>${verdict}
    <p class="dash-muted quiz-sum">Правильно: <b>${s.quiz.correct}</b> з ${s.quiz.total}${s.quiz.run > 1 ? ` · серія ${s.quiz.run} ${pl(s.quiz.run, "день", "дні", "днів")} 🔥` : ""}</p></section>`;
}

// ───────────── Ваш тиждень ─────────────

export function weekCard(activity: Record<string, number>, now: Date = new Date()): string {
  const w = weekStats(activity, now), max = Math.max(1, ...w.days.map((d) => d.n)), diff = w.total - w.prev;
  const bars = w.days.map((d, i) => `<li class="${d.n ? "on" : ""}${i === 6 ? " today" : ""}" style="--i:${i};--h:${Math.round((d.n / max) * 100)}%" title="${d.key}: ${d.n}"><i></i><span>${WD[new Date(d.key + "T00:00:00Z").getUTCDay()]}</span><b>${d.n || ""}</b></li>`).join("");
  const msg = !w.total && !w.prev ? "На цьому тижні ще не було кроків. Один урок, і графік оживе."
    : diff > 0 ? `На ${diff} ${pl(diff, "крок", "кроки", "кроків")} більше, ніж минулого тижня 📈`
    : diff === 0 ? "Стільки ж кроків, скільки минулого тижня. Ще один, і буде рекорд."
    : `Минулого тижня було на ${-diff} ${pl(-diff, "крок", "кроки", "кроків")} більше. Наздогнати можна ще ${-diff + 1} ${pl(-diff + 1, "кроком", "кроками", "кроками")} 💪`;
  return `<section class="card week-card"><h3>Ваш тиждень</h3>
    <div class="week-top"><b class="week-n">${w.total}</b><span class="dash-muted">${pl(w.total, "крок", "кроки", "кроків")} за 7 днів · було ${w.prev}</span></div>
    <ol class="week-bars" aria-label="Кроки за останні 7 днів">${bars}</ol>
    <p class="week-msg">${msg}</p>
    <p class="dash-muted">Активних днів: ${w.active} з 7${w.best ? ` · найкращий день: ${WDF[new Date(w.best.key + "T00:00:00Z").getUTCDay()]} (${w.best.n})` : ""}</p></section>`;
}

// ───────────── Найближчі цілі ─────────────

/** Показники з даних кабінету (без колекції й вікторини: ті беруться зі стану браузера) */
export type BaseStats = Omit<Stats, "items" | "quiz">;
export function baseStats(d: DashboardData, lessons: number, courses: number, coursesDone: number): BaseStats {
  return { lessons, tasks: d.tasksPassed, streak: Math.max(d.user.streak, longestRun(d.activity)), activeDays: Object.values(d.activity).filter((n) => n > 0).length, level: levelInfo(d.xp ?? 0).level, courses, coursesDone, quests: d.quests?.completed ?? 0 };
}
const withState = (b: BaseStats, s: RetState): Stats => ({ ...b, items: itemsOwned(s), quiz: s.quiz.correct });

export function goalsCard(b: BaseStats, uid: string, s: RetState = load(uid)): string {
  const st = withState(b, s), g = nearestGoals(st, 4), r = rankOf(st.level);
  const rows = g.map((x) => `<li class="ng"><span class="ng-e" aria-hidden="true">${x.e}</span><div class="ng-b"><div class="ng-top"><b>${x.cur} з ${x.goal}</b><span>${x.t}</span></div>
      <div class="ng-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${x.pct}" aria-label="${escA(x.t)}"><i style="width:${x.pct}%"></i></div>
      <small>${x.left <= 2 ? "Майже! " : ""}Ще ${x.left} ${x.unit}</small></div></li>`).join("");
  return `<section class="card goals-card" data-base="${escA(JSON.stringify(b))}"><h3>Найближчі цілі</h3>
    <p class="rank-row"><span class="rank-e" aria-hidden="true">${r.cur.e}</span><span>Звання: <b>${r.cur.t}</b>${r.next ? ` <span class="dash-muted">· до «${r.next.t}» ${r.toNext} ${pl(r.toNext, "рівень", "рівні", "рівнів")}</span>` : ""}</span></p>
    <ul class="ngs">${rows || `<li class="dash-muted">Усі позначки взято. Ви справжня легенда!</li>`}</ul></section>`;
}

// ───────────── Інтерактив ─────────────

const node = (html: string): Element => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild as Element; };
const reduced = (): boolean => !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Скриня й вікторина перемальовують лише свою картку, решта кабінету лишається на місці. Після зміни оновлюємо картку цілей */
export function mountReturn(uid: string): void {
  const swap = (sel: string, html: string): void => {
    const el = document.querySelector<HTMLElement>(sel);
    if (!el) return;
    el.replaceWith(node(html));
    const g = document.querySelector<HTMLElement>(".goals-card");
    if (g) { try { g.replaceWith(node(goalsCard(JSON.parse(g.dataset.base || "{}") as BaseStats, uid))); } catch { /* лишаємо стару картку */ } }
    bind();
  };
  const bind = (): void => {
    document.querySelector("[data-chest-open]")?.addEventListener("click", () => {
      const now = new Date(), r = openChest(load(uid), uid, dayKeyOf(now));
      if (!r) return;
      save(uid, r.state);
      swap("[data-chest-card]", chestCard(uid, now, r.state));
      const c = document.querySelector<HTMLElement>(".chest-got");
      if (c && !reduced()) c.classList.add("pop");
    }, { once: true });
    document.querySelectorAll<HTMLElement>("[data-quiz-pick]").forEach((b) => b.addEventListener("click", () => {
      const now = new Date(), q = quizOfDay(now);
      save(uid, answerQuiz(load(uid), q, Number(b.dataset.quizPick), dayKeyOf(now)));
      swap("[data-quiz-card]", quizCard(uid, now));
    }, { once: true }));
  };
  bind();
}
