// Поведінка інтерактивних блоків лендингу: тест, планувальник, фільтр порівняння, лічильники. Усе необов'язкове: сторінка читається й без цього коду.
import { QUIZ, estimate, planText, recommend } from "./home-interactive.ts";
import { courseName } from "./i18n-data.ts";
import { l, tr } from "./i18n.ts";
import { mountTyping } from "./typing-ui.ts";
import { esc } from "./util.ts";

const quiz = (): void => {
  const box = document.getElementById("quiz"), res = document.getElementById("quiz-res");
  if (!box || !res || box.dataset.ready) return;
  box.dataset.ready = "1";
  const upd = (): void => {
    const a: Record<string, string> = {};
    for (const q of QUIZ) { const v = box.querySelector<HTMLInputElement>(`input[name="${q.id}"]:checked`); if (v) a[q.id] = v.value; }
    if (Object.keys(a).length < QUIZ.length) return;
    const top = recommend(a);
    res.hidden = false;
    res.innerHTML = `<b>${tr("Рекомендуємо почати з", "We suggest starting with")}:</b><ol>${top.map((k, i) => `<li${i === 0 ? ' class="best"' : ""}><a href="${l("/ref/" + k)}">${esc(courseName(k))}</a></li>`).join("")}</ol><small>${tr("Це лише підказка: будь-який курс відкритий, мову можна змінити будь-коли.", "This is only a hint: every course is open, and you can switch at any time.")}</small>`;
  };
  box.addEventListener("change", upd);
};

const planner = (): void => {
  const sel = document.getElementById("plan-course") as HTMLSelectElement | null, rng = document.getElementById("plan-hpw") as HTMLInputElement | null;
  const out = document.getElementById("plan-out"), val = document.getElementById("plan-hpw-v"), bar = document.getElementById("plan-bar");
  if (!sel || !rng || !out || !val || !bar || sel.dataset.ready) return;
  sel.dataset.ready = "1";
  const upd = (): void => {
    const n = Number(sel.selectedOptions[0]?.dataset.n) || 0, h = Number(rng.value) || 1;
    val.textContent = String(h);
    out.textContent = planText(n, h);
    bar.style.width = Math.min(100, Math.round((estimate(n, h).weeks / 52) * 100)) + "%";
  };
  sel.addEventListener("change", upd);
  rng.addEventListener("input", upd);
};

const filter = (): void => {
  const chips = document.querySelector<HTMLElement>(".hm-chips:has(button[data-f])");
  if (!chips || chips.dataset.ready) return;
  chips.dataset.ready = "1";
  chips.hidden = false;
  const rows = Array.from(document.querySelectorAll<HTMLElement>(".hm-cmp-row[data-t]"));
  chips.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-f]");
    if (!b) return;
    const f = b.dataset.f ?? "";
    chips.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    rows.forEach((r) => { r.hidden = !!f && !(r.dataset.t ?? "").split(" ").includes(f); });
  });
};

/** Числа в смузі показників «набігають» від нуля, коли смуга з'являється на екрані */
const countUp = (): void => {
  if (typeof IntersectionObserver === "undefined" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const els = Array.from(document.querySelectorAll<HTMLElement>(".hm-stats b")).filter((e) => /^\d+$/.test(e.textContent ?? "") && !e.dataset.ready);
  if (!els.length) return;
  const io = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (!en.isIntersecting) return;
    io.unobserve(en.target);
    const el = en.target as HTMLElement, to = Number(el.textContent), t0 = performance.now();
    el.dataset.ready = "1";
    const step = (t: number): void => { const p = Math.min(1, (t - t0) / 900); el.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: 0.4 });
  els.forEach((e) => io.observe(e));
};

export function mountHomeExtras(): void { quiz(); planner(); filter(); countUp(); mountTyping(); }
