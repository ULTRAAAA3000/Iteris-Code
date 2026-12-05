// Пасхалка: Konami-код (↑ ↑ ↓ ↓ ← → ← → B A) запускає салют емодзі. Нічого не змінює на сервері й не заважає навігації.
import { toast } from "./ui.ts";

export const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"] as const;
/** Чистий автомат: додає натискання й каже, чи послідовність завершилась */
export function feed(buf: readonly string[], key: string): { buf: string[]; hit: boolean } {
  const k = key.length === 1 ? key.toLowerCase() : key, nb = [...buf, k].slice(-KONAMI.length);
  return { buf: nb, hit: nb.length === KONAMI.length && nb.every((x, i) => x === KONAMI[i]) };
}

export function burst(): void {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = document.createElement("div");
  box.className = "eg-burst"; box.setAttribute("aria-hidden", "true");
  const E = ["🎉", "⚡", "🔥", "⭐", "💻", "🚀", "🧠", "✨"];
  for (let i = 0; i < 28; i++) {
    const s = document.createElement("span");
    s.textContent = E[i % E.length];
    s.style.cssText = `left:${(i * 37) % 100}%;animation-delay:${(i % 7) * 0.08}s;--dx:${((i * 53) % 120) - 60}px`;
    box.append(s);
  }
  document.body.append(box);
  setTimeout(() => box.remove(), 3200);
}

let on = false;
export function initEaster(): void {
  if (on) return;
  on = true;
  let buf: string[] = [];
  window.addEventListener("keydown", (e) => {
    if (e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) { buf = []; return; }
    const r = feed(buf, e.key); buf = r.buf;
    if (r.hit) { buf = []; burst(); toast("🎮 Секрет знайдено: ви справжній кодер!"); }
  });
}
