// Фокус-таймер в уроці (помодоро): 25 хв роботи, 5 хв перерви. Лічильник сесій за день зберігається в браузері.
import { store } from "./util.ts";

export const WORK = 25 * 60, REST = 5 * 60;
export type Phase = "work" | "rest";
export const fmt = (sec: number): string => { const s = Math.max(0, Math.ceil(sec)); return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
export const len = (p: Phase): number => (p === "work" ? WORK : REST);
export const other = (p: Phase): Phase => (p === "work" ? "rest" : "work");
/** Скільки секунд лишилось, якщо кінець призначено на `end` (мс) */
export const left = (end: number, now: number): number => Math.max(0, Math.ceil((end - now) / 1000));
export const dayKey = (d: Date): string => "ic-focus-" + d.toISOString().slice(0, 10);
export const sessionsToday = (d: Date = new Date()): number => { const v = store.get<unknown>(dayKey(d), 0); return typeof v === "number" && v >= 0 ? Math.floor(v) : 0; };

const beep = (): void => {
  try {
    const A = window.AudioContext, c = new A(), o = c.createOscillator(), g = c.createGain();
    o.connect(g); g.connect(c.destination); o.frequency.value = 660; g.gain.value = 0.08; o.start(); o.stop(c.currentTime + 0.25);
    setTimeout(() => void c.close(), 600);
  } catch { /* звук необов'язковий */ }
};

export function mountFocus(host: HTMLElement): void {
  if (host.querySelector(".fx")) return;
  const box = document.createElement("div");
  box.className = "fx";
  box.innerHTML = `<div class="fx-top"><b>Фокус-таймер</b><span class="dash-muted">сьогодні сесій: <b data-fx-n>${sessionsToday()}</b></span></div>
    <div class="fx-row"><output class="fx-t" data-fx-t aria-live="off">${fmt(WORK)}</output><span class="fx-ph" data-fx-ph>Робота</span>
    <button type="button" class="btn small" data-fx-go>Старт</button><button type="button" class="btn small ghost" data-fx-reset>Скинути</button></div>`;
  host.append(box);
  const q = <T extends HTMLElement>(a: string): T => box.querySelector<T>(`[${a}]`) as T;
  const t = q("data-fx-t"), ph = q("data-fx-ph"), go = q<HTMLButtonElement>("data-fx-go"), n = q("data-fx-n");
  const title0 = document.title;
  let phase: Phase = "work", end = 0, tick: number | undefined, rem = WORK;
  const show = (): void => { t.textContent = fmt(rem); ph.textContent = phase === "work" ? "Робота" : "Перерва"; if (end) document.title = `${fmt(rem)} · ${title0}`; };
  const stop = (): void => { clearInterval(tick); tick = undefined; end = 0; document.title = title0; go.textContent = "Старт"; };
  const run = (): void => {
    end = Date.now() + rem * 1000; go.textContent = "Пауза";
    tick = window.setInterval(() => {
      rem = left(end, Date.now()); show();
      if (rem > 0) return;
      beep(); stop();
      if (phase === "work") { const k = sessionsToday() + 1; store.set(dayKey(new Date()), k); n.textContent = String(k); }
      phase = other(phase); rem = len(phase); show(); run();
    }, 500);
    show();
  };
  go.addEventListener("click", () => { if (tick) { rem = left(end, Date.now()); stop(); show(); } else run(); });
  q("data-fx-reset").addEventListener("click", () => { stop(); phase = "work"; rem = WORK; show(); });
  const gone = (): void => { if (!document.contains(box)) { stop(); window.removeEventListener("hashchange", gone); } };
  new MutationObserver(gone).observe(document.body, { childList: true, subtree: true });
}
