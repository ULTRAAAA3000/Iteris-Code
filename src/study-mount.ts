// Поведінка сторінок «Студії»: сортування, складність, шпаргалки, картки, фокус-таймер, ідеї. Розмітка приходить із study-pages.ts і повна без JS.
import { mountAlgo } from "./algo-mount.ts";
import { mountGit } from "./git-mount.ts";
import { mountRegexQuest } from "./regex-quest-mount.ts";
import { tr } from "./i18n.ts";
import { dayKey, dayNumber } from "./lab-logic.ts";
import { CARDS } from "./study-data-cards.ts";
import { BIGO_META, BO_H, TOPIC_NAME, bigoPaths, barsHtml, FOCUS_PRESETS } from "./study-pages.ts";
import * as S from "./study-logic.ts";
import { plural } from "./study-logic.ts";

const $ = <T extends HTMLElement>(id: string): T | null => document.getElementById(id) as T | null;
const once = (el: HTMLElement | null, key = "ready"): el is HTMLElement => { if (!el || el.dataset[key]) return false; el.dataset[key] = "1"; return true; };
const get = <T,>(key: string, d: T): T => { try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : d; } catch { return d; } };
const put = (key: string, v: unknown): void => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* сховище недоступне */ } };
const show = (...els: (HTMLElement | null)[]): void => els.forEach((e) => { if (e) e.hidden = false; });
/** Група чіпів-фільтрів: у callback приходить значення натиснутої кнопки (порожнє = «усі») */
const chipGroup = (id: string, attr: string, cb: (v: string) => void): void => {
  const g = $(id); if (!g) return; g.hidden = false;
  g.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>(`button[data-${attr}]`); if (!b) return;
    g.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    cb(b.getAttribute(`data-${attr}`) ?? "");
  });
};
/** Текст із `кодом` у зворотних лапках → вузли з <code> (без innerHTML) */
const richInto = (el: HTMLElement, text: string): void => el.replaceChildren(...text.split("`").map((p, i) => { if (i % 2) { const c = document.createElement("code"); c.textContent = p; return c; } return document.createTextNode(p); }));

/* ---------- Сортування ---------- */
const sorting = (): void => {
  const root = $("so"), wrap = $("so-bars");
  if (!root || !wrap || !once(root)) return;
  show($("so-bar"), $("so-stats"), $("so-actions"));
  const algo = $<HTMLSelectElement>("so-algo")!, size = $<HTMLInputElement>("so-size")!, speed = $<HTMLInputElement>("so-speed")!, play = $<HTMLButtonElement>("so-play")!;
  let seed = 1, base: number[] = [], cur: number[] = [], ops: S.SortOp[] = [], idx = 0, timer = 0;
  const DELAY = [400, 300, 220, 160, 110, 80, 50, 30, 20, 16];
  const paint = (hi: readonly number[] = [], cls = "", all = ""): void => {
    const bars = wrap.children;
    if (bars.length !== cur.length) wrap.innerHTML = barsHtml(cur);
    const mx = Math.max(...cur, 1);
    for (let i = 0; i < cur.length; i++) { const b = wrap.children[i] as HTMLElement; b.style.height = Math.round((cur[i] / mx) * 100) + "%"; b.className = all || (hi.includes(i) ? cls : ""); }
  };
  const count = (): void => { const c = S.opCounts(ops.slice(0, idx)); $("so-cmp")!.textContent = String(c.cmp); $("so-wr")!.textContent = String(c.write); };
  const stop = (): void => { clearInterval(timer); timer = 0; play.textContent = tr("Старт", "Start"); };
  const reset = (): void => { stop(); cur = [...base]; ops = S.sortOps(algo.value as S.SortId, base); idx = 0; $("so-state")!.textContent = ""; count(); paint(); };
  const fresh = (): void => { seed = (seed * 7919 + Math.floor(Math.random() * 1e6)) >>> 0; base = S.shuffled(Number(size.value), seed); reset(); };
  const step = (): boolean => {
    if (idx >= ops.length) { stop(); paint([], "", "so-done"); $("so-state")!.textContent = tr("Готово", "Done"); return false; }
    const o = ops[idx++];
    if (o.t === "swap") [cur[o.i], cur[o.j]] = [cur[o.j], cur[o.i]]; else if (o.t === "set") cur[o.i] = o.v;
    count(); paint(o.t === "cmp" ? [o.i, o.j] : o.t === "swap" ? [o.i, o.j] : [o.i], o.t === "cmp" ? "so-cmp" : "so-sw");
    if (idx >= ops.length) { stop(); paint([], "", "so-done"); $("so-state")!.textContent = tr("Готово", "Done"); return false; }
    return true;
  };
  const run = (): void => { const k = Number(speed.value) >= 9 ? 5 : Number(speed.value) >= 7 ? 2 : 1; for (let i = 0; i < k; i++) if (!step()) break; };
  const start = (): void => {
    if (timer) { stop(); return; }
    if (idx >= ops.length) reset();
    play.textContent = tr("Пауза", "Pause");
    timer = window.setInterval(() => { if (!document.body.contains(root)) { stop(); return; } run(); }, DELAY[Number(speed.value) - 1] ?? 80);
  };
  play.addEventListener("click", start);
  $("so-step")!.addEventListener("click", () => { stop(); if (idx >= ops.length) reset(); step(); });
  $("so-shuffle")!.addEventListener("click", fresh);
  algo.addEventListener("change", reset);
  size.addEventListener("input", fresh);
  speed.addEventListener("input", () => { if (timer) { stop(); start(); } });
  base = S.shuffled(Number(size.value), seed); reset();
};

/* ---------- Складність ---------- */
const bigo = (): void => {
  const root = $("bo"), lines = $("bo-lines"), range = $<HTMLInputElement>("bo-range");
  if (!root || !lines || !range || !once(root)) return;
  show($("bo-bar"));
  const off = new Set<string>();
  const draw = (): void => {
    const n = Number(range.value), ymax = Math.max(n * n, 100);
    $("bo-n")!.textContent = String(n);
    lines.innerHTML = bigoPaths(n, ymax);
    lines.querySelectorAll<SVGElement>("[data-id]").forEach((p) => { if (off.has(p.dataset.id ?? "")) p.style.display = "none"; });
    $("bo-note")!.textContent = tr(`Вісь Y обрізано на ${ymax} кроках, щоб швидкі функції були помітні: O(n!) і O(2ⁿ) вилітають за межі вже при невеликому n.`, `The Y axis is cut at ${ymax} steps so the fast functions stay visible: O(n!) and O(2ⁿ) leave the chart already at a small n.`);
  };
  $("bo-legend")?.querySelectorAll<HTMLButtonElement>("button[data-id]").forEach((b) => {
    b.disabled = false;
    b.addEventListener("click", () => { const id = b.dataset.id ?? ""; if (off.has(id)) off.delete(id); else off.add(id); b.setAttribute("aria-pressed", String(!off.has(id))); draw(); });
  });
  range.addEventListener("input", draw);
  void BIGO_META; void BO_H;
};

/* ---------- Шпаргалки ---------- */
const sheets = (): void => {
  const root = $("sh"), q = $<HTMLInputElement>("sh-q");
  if (!root || !q || !once(root)) return;
  show($("sh-bar"));
  let sheet = "";
  const items = Array.from(root.querySelectorAll<HTMLLIElement>(".sh-list li"));
  const apply = (): void => {
    const w = q.value.trim().toLowerCase(); let n = 0;
    items.forEach((li) => { const sec = li.closest<HTMLElement>(".sh-sheet")!; const ok = (!sheet || sec.dataset.s === sheet) && (!w || (li.dataset.t ?? "").includes(w)); li.hidden = !ok; if (ok) n++; });
    root.querySelectorAll<HTMLElement>(".sh-sheet").forEach((s) => { s.hidden = !s.querySelector("li:not([hidden])"); });
    $("sh-count")!.textContent = tr(`${n} ${plural(n, ["рядок", "рядки", "рядків"])}`, `${n} ${n === 1 ? "line" : "lines"}`); $("sh-empty")!.hidden = n > 0;
  };
  items.forEach((li) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "sh-copy"; b.textContent = tr("Копіювати", "Copy"); b.setAttribute("aria-label", tr("Копіювати рядок", "Copy line"));
    b.addEventListener("click", () => {
      const done = (ok: boolean): void => { b.textContent = ok ? tr("Скопійовано", "Copied") : tr("Виділіть і скопіюйте", "Select and copy"); window.setTimeout(() => { b.textContent = tr("Копіювати", "Copy"); }, 1400); };
      const text = li.querySelector("code")?.textContent ?? "";
      const legacy = (): boolean => { try { const t = document.createElement("textarea"); t.value = text; t.style.position = "fixed"; t.style.opacity = "0"; document.body.append(t); t.select(); const ok = document.execCommand("copy"); t.remove(); return ok; } catch { return false; } };
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => done(true), () => done(legacy())); else done(legacy());
    });
    li.append(b);
  });
  chipGroup("sh-chips", "s", (v) => { sheet = v; apply(); });
  q.addEventListener("input", apply);
};

/* ---------- Картки ---------- */
const flashcards = (): void => {
  const root = $("fc"), card = $("fc-card");
  if (!root || !card || !once(root)) return;
  show(card, $("fc-stats"), $("fc-actions"));
  const day = dayNumber(new Date());
  let deck = get<S.Deck>("iteris-fc", {}), topic = "", last = "", curCard: (typeof CARDS)[number] | null = null, flipped = false;
  const flip = $<HTMLButtonElement>("fc-flip")!, ok = $<HTMLButtonElement>("fc-ok")!, no = $<HTMLButtonElement>("fc-no")!, ans = $("fc-a")!;
  const stats = (): void => { const s = S.deckStats(CARDS, deck, day); $("fc-new")!.textContent = String(s.fresh); $("fc-lrn")!.textContent = String(s.learning); $("fc-kn")!.textContent = String(s.known); $("fc-due")!.textContent = String(s.due); };
  const next = (): void => {
    const q = S.dueCards(CARDS, deck, day, topic);
    curCard = q.find((c) => c.id !== last) ?? q[0] ?? null; flipped = false; ans.hidden = true; ok.hidden = no.hidden = true; stats();
    if (!curCard) { $("fc-topic")!.textContent = ""; $("fc-q")!.textContent = tr("На сьогодні все повторено. Повертайтеся завтра!", "Everything is reviewed for today. Come back tomorrow!"); flip.hidden = true; return; }
    flip.hidden = false; $("fc-topic")!.textContent = TOPIC_NAME(curCard.topic);
    richInto($("fc-q")!, tr(curCard.q[0], curCard.q[1])); richInto(ans, tr(curCard.a[0], curCard.a[1]));
  };
  const reveal = (): void => { if (!curCard || flipped) return; flipped = true; ans.hidden = false; flip.hidden = true; ok.hidden = no.hidden = false; ok.focus(); };
  const answer = (good: boolean): void => { if (!curCard || !flipped) return; deck = S.review(deck, curCard.id, good, day); put("iteris-fc", deck); last = curCard.id; next(); };
  flip.addEventListener("click", reveal); ok.addEventListener("click", () => answer(true)); no.addEventListener("click", () => answer(false));
  $("fc-reset")!.addEventListener("click", () => { deck = {}; put("iteris-fc", deck); last = ""; next(); });
  chipGroup("fc-chips", "t", (v) => { topic = v; last = ""; next(); });
  next();
};

/* ---------- Фокус ---------- */
const focus = (): void => {
  const root = $("fo"), clock = $("fo-clock");
  if (!root || !clock || !once(root)) return;
  show($("fo-presets"), $("fo-actions"));
  const baseTitle = document.title;
  let preset = FOCUS_PRESETS[0], mode: "focus" | "break" = "focus", total = preset[0] * 60, left = total, end = 0, timer = 0, log = get<Record<string, number>>("iteris-focus", {});
  const go = $<HTMLButtonElement>("fo-go")!;
  const week = (): void => {
    const w = S.weekTotals(log, new Date()), mx = Math.max(...w.map((d) => d.min), 30);
    $("fo-week")!.replaceChildren(...w.map((d) => { const col = document.createElement("div"), i = document.createElement("i"), s = document.createElement("span"); i.style.height = Math.max(2, Math.round((d.min / mx) * 100)) + "%"; i.title = `${d.key}: ${d.min}`; s.textContent = d.key.slice(8); col.append(i, s); return col; }));
    $("fo-total")!.textContent = String(w.reduce((n, d) => n + d.min, 0));
  };
  const paint = (): void => {
    clock.textContent = S.fmtClock(left); $("fo-bar")!.style.width = Math.round(((total - left) / total) * 100) + "%";
    $("fo-mode")!.textContent = mode === "focus" ? tr("Робота", "Focus") : tr("Відпочинок", "Break");
    document.title = timer ? `${S.fmtClock(left)} · ${baseTitle}` : baseTitle; root.dataset.mode = mode;
  };
  const beep = (): void => { try { const A = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; const c = new A(), o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination); g.gain.value = 0.08; o.frequency.value = 880; o.start(); o.stop(c.currentTime + 0.4); } catch { /* звук недоступний */ } };
  const stop = (): void => { clearInterval(timer); timer = 0; go.textContent = tr("Старт", "Start"); };
  const setMode = (m: "focus" | "break"): void => { mode = m; total = (m === "focus" ? preset[0] : preset[1]) * 60; left = total; stop(); paint(); };
  const finish = (): void => {
    if (mode === "focus") { log = S.addMinutes(log, dayKey(new Date()), preset[0]); put("iteris-focus", log); week(); }
    beep(); setMode(mode === "focus" ? "break" : "focus");
  };
  const tick = (): void => { if (!document.body.contains(root)) { stop(); return; } left = Math.max(0, Math.ceil((end - Date.now()) / 1000)); paint(); if (left <= 0) finish(); };
  go.addEventListener("click", () => { if (timer) { stop(); paint(); return; } end = Date.now() + left * 1000; go.textContent = tr("Пауза", "Pause"); timer = window.setInterval(tick, 250); tick(); });
  $("fo-skip")!.addEventListener("click", () => setMode(mode === "focus" ? "break" : "focus"));
  $("fo-reset")!.addEventListener("click", () => setMode("focus"));
  $("fo-presets")!.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-w]"); if (!b) return;
    preset = [Number(b.dataset.w), Number(b.dataset.b)] as const;
    $("fo-presets")!.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); setMode("focus");
  });
  week(); paint();
};

/* ---------- Ідеї ---------- */
const ideas = (): void => {
  const root = $("id"), grid = $("id-grid");
  if (!root || !grid || !once(root)) return;
  show($("id-actions"));
  let lv = "", tp = "";
  const cards = Array.from(grid.querySelectorAll<HTMLElement>(".id-card"));
  const apply = (): HTMLElement[] => {
    const vis = cards.filter((c) => (!lv || c.dataset.lv === lv) && (!tp || c.dataset.tp === tp));
    cards.forEach((c) => { c.hidden = !vis.includes(c); c.classList.remove("pick"); });
    $("id-count")!.textContent = tr(`${vis.length} ${plural(vis.length, ["ідея", "ідеї", "ідей"])}`, `${vis.length} ${vis.length === 1 ? "idea" : "ideas"}`); $("id-empty")!.hidden = vis.length > 0; return vis;
  };
  chipGroup("id-level", "lv", (v) => { lv = v; apply(); });
  chipGroup("id-topic", "tp", (v) => { tp = v; apply(); });
  $("id-rand")!.addEventListener("click", () => {
    const vis = apply(); if (!vis.length) return;
    const c = vis[Math.floor(Math.random() * vis.length)]; c.classList.add("pick"); c.querySelector("details")!.open = true; c.scrollIntoView({ block: "center", behavior: "smooth" });
  });
};

/** Підключає поведінку сторінок «Студії»; безпечно викликати на будь-якій сторінці: кожен блок шукає свою розмітку */
export function mountStudyExtras(): void { sorting(); bigo(); sheets(); flashcards(); focus(); ideas(); mountAlgo(); mountGit(); mountRegexQuest(); }
