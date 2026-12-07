// Поведінка «Regex-квесту»: вибір рівня, живе введення виразу, позначки рядків, підказка й відповідь, зірки з прогресом у localStorage.
import { tr } from "./i18n.ts";
import { evaluate, LEVELS, stars, type Level } from "./regex-quest-logic.ts";
import { esc, store } from "./util.ts";

const KEY = "ic-rxq";
type Saved = Record<string, number>;
const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const load = (): Saved => { const v = store.get<unknown>(KEY, {}); const o: Saved = {}; if (v && typeof v === "object") for (const [k, n] of Object.entries(v as Record<string, unknown>)) if (LEVELS.some((l) => l.id === k) && typeof n === "number" && n >= 1 && n <= 3) o[k] = Math.floor(n); return o; };
const msg = (e: string): string => e === "nested" ? tr("Вкладені повтори на кшталт (a+)+ заблоковано: вони можуть зависнути. Спростіть вираз.", "Nested repeats like (a+)+ are blocked: they can freeze. Simplify the pattern.")
  : e === "long" ? tr("Вираз задовгий.", "The pattern is too long.") : tr("Помилка в записі виразу: ", "Syntax error: ") + e.replace(/^syntax:/, "").replace(/^Invalid regular expression: /, "");

export function mountRegexQuest(): void {
  const root = document.getElementById("rq");
  if (!root || root.dataset.ready) return;
  root.dataset.ready = "1";
  const levels = $("rq-levels"), card = $("rq-card"), prog = $("rq-prog");
  levels.hidden = false; card.hidden = false;
  const saved = load();
  let cur = Math.max(0, LEVELS.findIndex((l) => !saved[l.id])), pattern = "", hinted = false, sol = false;
  const total = (): number => Object.values(saved).reduce((a, b) => a + b, 0);
  const chips = (): void => {
    levels.innerHTML = LEVELS.map((l, i) => `<button type="button" class="rq-chip${i === cur ? " cur" : ""}${saved[l.id] ? " done" : ""}" data-i="${i}" aria-label="${tr("Рівень", "Level")} ${i + 1}: ${esc(tr(l.uk, l.en))}${saved[l.id] ? ", " + tr("пройдено", "done") : ""}" aria-pressed="${i === cur}">${saved[l.id] ? "✓" : i + 1}</button>`).join("");
    prog.textContent = `${Object.keys(saved).length} / ${LEVELS.length} · ★ ${total()}`;
  };
  const rowsHtml = (lv: Level, p: string): { html: string; solved: boolean; err: string | null } => {
    const r = evaluate(lv, p);
    const html = r.rows.map((x) => `<li class="rq-row ${x.got === null ? "" : x.pass ? "ok" : "bad"}"><code>${esc(x.text)}</code><span class="rq-want">${x.want ? tr("має підійти", "should match") : tr("не має підходити", "should not match")}</span><span class="rq-mark" aria-hidden="true">${x.got === null ? "○" : x.pass ? "✓" : "✗"}</span><span class="sr-only">${x.got === null ? "" : x.pass ? tr("вірно", "correct") : tr("невірно", "wrong")}</span></li>`).join("");
    return { html, solved: r.solved, err: r.error };
  };
  const draw = (): void => {
    const lv = LEVELS[cur], r = rowsHtml(lv, pattern);
    card.innerHTML = `<h3>${cur + 1}. ${esc(tr(lv.uk, lv.en))}</h3><p>${esc(tr(lv.goalUk, lv.goalEn))}</p>
      <div class="rq-in"><span aria-hidden="true">/</span><input id="rq-input" type="text" value="${esc(pattern)}" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" maxlength="120" aria-label="${tr("Регулярний вираз", "Regular expression")}" placeholder="${tr("ваш вираз", "your pattern")}"><span aria-hidden="true">/${lv.flags}</span></div>
      <p class="rq-err" id="rq-err" role="alert">${r.err ? esc(msg(r.err)) : ""}</p>
      <ul class="rq-rows" id="rq-rows">${r.html}</ul>
      <div class="rq-win" id="rq-win" role="status"></div>
      <div class="ty-actions"><button type="button" class="btn small ghost" id="rq-hint">${tr("Підказка", "Hint")}</button><button type="button" class="btn small ghost" id="rq-sol">${tr("Показати відповідь", "Show answer")}</button><button type="button" class="btn small" id="rq-next" hidden>${tr("Далі", "Next")}</button></div>
      <p class="rq-hinttxt dash-muted" id="rq-hinttxt" ${hinted ? "" : "hidden"}>${esc(tr(lv.hintUk, lv.hintEn))}</p>
      <p class="rq-soltxt" id="rq-soltxt" ${sol ? "" : "hidden"}>${tr("Відповідь:", "Answer:")} <code>${esc(lv.sol)}</code></p>`;
    update(false);
  };
  const update = (typing: boolean): void => {
    const lv = LEVELS[cur], r = rowsHtml(lv, pattern);
    $("rq-rows").innerHTML = r.html; $("rq-err").textContent = r.err ? msg(r.err) : "";
    const win = $("rq-win"), next = $("rq-next");
    if (r.solved && pattern) {
      const s = stars(hinted, sol), first = !saved[lv.id];
      if (first) { saved[lv.id] = s; store.set(KEY, saved); chips(); } else if (typing && s > saved[lv.id]) { saved[lv.id] = s; store.set(KEY, saved); chips(); }
      win.textContent = `${"★".repeat(saved[lv.id])}${"☆".repeat(3 - saved[lv.id])} ${tr("Рівень пройдено!", "Level complete!")}${Object.keys(saved).length === LEVELS.length ? " " + tr("Ви пройшли весь квест!", "You finished the whole quest!") : ""}`;
      win.classList.add("on"); next.hidden = cur >= LEVELS.length - 1;
    } else { win.textContent = ""; win.classList.remove("on"); next.hidden = true; }
  };
  const go = (i: number): void => { cur = Math.max(0, Math.min(LEVELS.length - 1, i)); pattern = ""; hinted = false; sol = false; chips(); draw(); };
  levels.addEventListener("click", (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>("[data-i]"); if (b) go(Number(b.dataset.i)); });
  card.addEventListener("input", (e) => { if ((e.target as HTMLElement).id === "rq-input") { pattern = (e.target as HTMLInputElement).value; update(true); } });
  card.addEventListener("click", (e) => {
    const id = (e.target as HTMLElement).closest("button")?.id;
    if (id === "rq-hint") { hinted = true; $("rq-hinttxt").hidden = false; }
    else if (id === "rq-sol") { hinted = true; sol = true; $("rq-hinttxt").hidden = false; $("rq-soltxt").hidden = false; }
    else if (id === "rq-next") go(cur + 1);
  });
  chips(); draw();
}
