// Допомога навчанню в уроці: смуга прогресу читання, особисті нотатки (автозбереження) і самооцінка складності.
// Усе лишається в браузері; блок додається до готової сторінки уроку, тож нічого не ламає при вимкненому JS.
import { mountFocus } from "./focus-timer.ts";
import { store } from "./util.ts";

export const MAX_NOTE = 4000;
export const RATINGS = [["easy", "Легко", "😄"], ["ok", "Нормально", "🙂"], ["hard", "Складно", "🤔"]] as const;
export type Rating = (typeof RATINGS)[number][0];

export const noteKey = (k: string, n: number): string => `ic-note-${k}:${n}`;
export const rateKey = (k: string, n: number): string => `ic-rate-${k}:${n}`;
export const clampNote = (s: string): string => s.slice(0, MAX_NOTE);
export const isRating = (v: unknown): v is Rating => RATINGS.some((r) => r[0] === v);

/** Скільки відсотків статті проскролено: 0 нагорі, 100, коли дно статті дійшло до низу вікна */
export function readPct(top: number, h: number, vh: number): number {
  const span = h - vh;
  if (!(span > 0)) return 100;
  return Math.max(0, Math.min(100, Math.round(((vh - top) / (span + vh)) * 100)));
}

export const hintFor = (r: Rating | null): string =>
  r === "hard" ? "Це нормально. Спробуйте переказати урок своїми словами в нотатках, а потім перепишіть приклад з нуля." :
  r === "easy" ? "Чудово! Можна одразу переходити до наступного уроку або спробувати завдання складніше." :
  r === "ok" ? "Гарний темп. Закріпіть уроком практики: розв'яжіть завдання або перепишіть приклад по пам'яті." : "";

export function mountLessonExtras(k: string, n: number): void {
  const prose = document.querySelector<HTMLElement>(".lesson .prose, .ws-prose, .prose");
  if (!prose || document.querySelector(".lx")) return;
  const rate = store.get<unknown>(rateKey(k, n), null), cur: Rating | null = isRating(rate) ? rate : null;
  const saved = store.get<unknown>(noteKey(k, n), ""), text = typeof saved === "string" ? clampNote(saved) : "";
  const box = document.createElement("section");
  box.className = "lx"; box.setAttribute("aria-label", "Мої нотатки до уроку");
  box.innerHTML = `<h3>Мої нотатки до уроку</h3>
    <div class="lx-rate" role="group" aria-label="Наскільки складним був урок">${RATINGS.map(([id, t, e]) => `<button type="button" class="lx-chip" data-rate="${id}" aria-pressed="${id === cur}"><span aria-hidden="true">${e}</span> ${t}</button>`).join("")}</div>
    <p class="lx-hint dash-muted" data-lx-hint aria-live="polite">${hintFor(cur)}</p>
    <label class="sr-only" for="lx-note">Нотатка</label>
    <textarea id="lx-note" class="lx-note" rows="4" maxlength="${MAX_NOTE}" placeholder="Що було головним в уроці? Запишіть своїми словами…"></textarea>
    <p class="lx-foot dash-muted"><span data-lx-count>0</span> / ${MAX_NOTE} · <span data-lx-state>зберігається автоматично в цьому браузері</span></p>`;
  prose.after(box);
  mountFocus(box);
  const ta = box.querySelector<HTMLTextAreaElement>("textarea") as HTMLTextAreaElement, cnt = box.querySelector("[data-lx-count]") as HTMLElement, st = box.querySelector("[data-lx-state]") as HTMLElement, hint = box.querySelector("[data-lx-hint]") as HTMLElement;
  ta.value = text; cnt.textContent = String(text.length);
  let t: number | undefined;
  ta.addEventListener("input", () => {
    cnt.textContent = String(ta.value.length); st.textContent = "збереження…";
    clearTimeout(t);
    t = window.setTimeout(() => { store.set(noteKey(k, n), clampNote(ta.value)); st.textContent = "збережено"; }, 500);
  });
  box.querySelector(".lx-rate")?.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-rate]");
    if (!b || !isRating(b.dataset.rate)) return;
    const v = b.dataset.rate, on = b.getAttribute("aria-pressed") === "true";
    store.set(rateKey(k, n), on ? null : v);
    box.querySelectorAll<HTMLElement>("[data-rate]").forEach((x) => x.setAttribute("aria-pressed", String(!on && x.dataset.rate === v)));
    hint.textContent = on ? "" : hintFor(v);
  });
  // смуга прогресу читання
  document.querySelector(".read-bar")?.remove();
  const bar = document.createElement("div");
  bar.className = "read-bar"; bar.setAttribute("aria-hidden", "true"); bar.innerHTML = "<i></i>";
  document.body.append(bar);
  const fill = bar.firstElementChild as HTMLElement;
  const upd = (): void => { const r = prose.getBoundingClientRect(); fill.style.width = readPct(r.top, r.height, innerHeight) + "%"; };
  window.addEventListener("scroll", upd, { passive: true }); upd();
  const off = (): void => { if (!document.contains(prose)) { bar.remove(); window.removeEventListener("scroll", upd); window.removeEventListener("scroll", off); } };
  window.addEventListener("scroll", off, { passive: true });
}
