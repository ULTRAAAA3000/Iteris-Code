// «Код-друкарка» на лендингу: надрукуйте фрагмент коду, побачте швидкість і точність; найкращий результат зберігається в браузері.
// Без JS блок показує фрагмент і підказку; уся інтерактивність додається в mountTyping.
import { l, tr } from "./i18n.ts";
import { grade, isDone, nextSnippet, score, snippetOfDay, type Snippet } from "./typing-logic.ts";
import { escA, store } from "./util.ts";

const BEST = "ic-typing-best";
const chars = (code: string): string => [...code].map((c, i) => `<span data-i="${i}">${escA(c)}</span>`).join("");

export const typerHtml = (now: Date = new Date()): string => {
  const s = snippetOfDay(now);
  return `<section class="typ" id="typing" aria-labelledby="typ-h">
    <div class="typ-head"><h2 id="typ-h">${tr("Код-друкарка", "Code typer")}</h2>
      <p>${tr("Надрукуйте рядок коду якомога швидше й без помилок. Це розминка для пальців, а не іспит.", "Type the line of code as fast and clean as you can. A warm-up for your fingers, not an exam.")}</p></div>
    <div class="typ-box">
      <div class="typ-meta"><span class="typ-lang" data-typ-lang>${escA(s.lang)}</span><span class="typ-best" data-typ-best hidden></span></div>
      <pre class="typ-code" data-typ-code data-id="${s.id}" aria-label="${tr("Фрагмент для друку", "Snippet to type")}">${chars(s.code)}</pre>
      <input class="typ-in" data-typ-in type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="${tr("Друкуйте тут", "Type here")}" placeholder="${tr("Почніть друкувати тут…", "Start typing here…")}" disabled>
      <div class="typ-live" aria-live="polite"><span><b data-typ-wpm>0</b> ${tr("сл/хв", "wpm")}</span><span><b data-typ-acc>100</b>% ${tr("точність", "accuracy")}</span></div>
      <div class="typ-res" data-typ-res hidden></div>
      <noscript><p>${tr("Для гри потрібен JavaScript.", "This game needs JavaScript.")}</p></noscript>
      <div class="typ-actions"><button type="button" class="btn small" data-typ-again hidden>${tr("Ще раз", "Again")}</button><button type="button" class="btn small ghost" data-typ-next hidden>${tr("Інший рядок", "Another line")}</button><a class="btn small ghost" href="${l("/typing")}">${tr("Повний тренажер друку", "Full typing trainer")}</a></div>
    </div></section>`;
};

export function mountTyping(): void {
  const root = document.getElementById("typing");
  if (!root || root.dataset.ready) return;
  root.dataset.ready = "1";
  const $ = <T extends HTMLElement>(a: string): T => root.querySelector<T>(`[${a}]`) as T;
  const code = $<HTMLElement>("data-typ-code"), inp = $<HTMLInputElement>("data-typ-in"), lang = $("data-typ-lang"), best = $("data-typ-best");
  const wpmEl = $("data-typ-wpm"), accEl = $("data-typ-acc"), res = $("data-typ-res"), again = $("data-typ-again"), next = $("data-typ-next");
  let cur: Snippet = snippetOfDay(new Date()), t0 = 0, finished = false;
  const showBest = (): void => { const b = store.get<number>(BEST, 0); best.hidden = !b; best.textContent = b ? `${tr("Рекорд", "Best")}: ${b} ${tr("сл/хв", "wpm")}` : ""; };
  const paint = (typed: string): void => {
    const sp = code.children;
    for (let i = 0; i < sp.length; i++) sp[i].className = i < typed.length ? (typed[i] === cur.code[i] ? "ok" : "bad") : i === typed.length ? "cur" : "";
  };
  const reset = (s: Snippet): void => {
    cur = s; t0 = 0; finished = false;
    code.dataset.id = s.id; code.innerHTML = chars(s.code); lang.textContent = s.lang;
    inp.value = ""; inp.disabled = false; inp.maxLength = s.code.length;
    wpmEl.textContent = "0"; accEl.textContent = "100"; res.hidden = true; again.hidden = true; next.hidden = true;
    paint(""); showBest();
  };
  const finish = (typed: string): void => {
    finished = true; inp.disabled = true;
    const sc = score(cur.code, typed, performance.now() - t0), g = grade(sc.wpm, sc.acc), prev = store.get<number>(BEST, 0), rec = sc.acc >= 90 && sc.wpm > prev;
    if (rec) store.set(BEST, sc.wpm);
    res.hidden = false;
    res.innerHTML = `<span class="typ-g" aria-hidden="true">${g.e}</span><div><b>${escA(g.t)}</b><br>${sc.wpm} ${tr("сл/хв", "wpm")} · ${sc.acc}% ${tr("точність", "accuracy")}${sc.errors ? ` · ${sc.errors} ${tr("помилок", "errors")}` : ""}${rec ? ` · <b>${tr("новий рекорд!", "new best!")}</b>` : sc.acc < 90 ? ` · ${tr("точність нижче 90%: рекорд не зараховано", "accuracy under 90%: no record")}` : ""}</div>`;
    again.hidden = false; next.hidden = false; again.focus();
    showBest();
  };
  inp.addEventListener("input", () => {
    if (finished) return;
    if (!t0) t0 = performance.now();
    const typed = inp.value;
    paint(typed);
    const sc = score(cur.code, typed, performance.now() - t0);
    wpmEl.textContent = String(typed.length > 3 ? sc.wpm : 0); accEl.textContent = String(sc.acc);
    if (isDone(cur.code, typed)) finish(typed);
  });
  inp.addEventListener("paste", (e) => e.preventDefault());
  again.addEventListener("click", () => { reset(cur); inp.focus(); });
  next.addEventListener("click", () => { reset(nextSnippet(cur.id)); inp.focus(); });
  reset(cur);
}
