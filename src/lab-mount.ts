// Поведінка сторінок «Лабораторії»: пісочниця, порівняння, тренажер друку, інструменти, вікторини й задача дня, розбір помилок. Усе необов'язкове: без цього коду сторінки читаються.
import { courseName } from "./i18n-data.ts";
import { tr } from "./i18n.ts";
import { PUZZLES, TYPING } from "./lab-data-code.ts";
import { QUIZZES } from "./lab-data-learn.ts";
import * as L from "./lab-logic.ts";
import { PRESETS } from "./lab-pages.ts";
import { esc } from "./util.ts";

const $ = <T extends HTMLElement>(id: string): T | null => document.getElementById(id) as T | null;
const once = (el: HTMLElement | null, key = "ready"): el is HTMLElement => { if (!el || el.dataset[key]) return false; el.dataset[key] = "1"; return true; };
const get = <T,>(key: string, d: T): T => { try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : d; } catch { return d; } };
const put = (key: string, v: unknown): void => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* сховище недоступне */ } };
const nm = (k: string): string => { try { return courseName(k); } catch { return k; } };

/* ---------- Порівняння синтаксису ---------- */
const compare = (): void => {
  const root = $("cp"), a = $<HTMLSelectElement>("cp-a"), b = $<HTMLSelectElement>("cp-b");
  if (!root || !a || !b || !once(root)) return;
  const bar = root.querySelector<HTMLElement>(".cp-bar");
  if (bar) bar.hidden = false;
  const saved = get<[string, string]>("iteris-cmp", ["python", "go"]);
  a.value = saved[0]; b.value = saved[1];
  if (a.value === b.value) b.value = a.value === "go" ? "python" : "go";
  const run = (): void => {
    root.querySelectorAll<HTMLElement>(".cp-cols").forEach((c) => c.classList.add("two"));
    root.querySelectorAll<HTMLElement>("figure[data-l]").forEach((f) => { f.hidden = f.dataset.l !== a.value && f.dataset.l !== b.value; if (f.dataset.l === a.value) f.style.order = "1"; else f.style.order = "2"; });
    put("iteris-cmp", [a.value, b.value]);
  };
  a.addEventListener("change", run); b.addEventListener("change", run);
  run();
};

/* ---------- Пісочниця ---------- */
const frameDoc = (html: string, css: string, js: string): string =>
  `<!doctype html><html><head><meta charset="utf-8"><style>${css.replace(/<\/style/gi, "<\\/style")}</style></head><body>${html}<script>(function(){var P=function(t,a){try{parent.postMessage({pg:1,t:t,a:Array.prototype.map.call(a,function(x){try{return typeof x==="string"?x:JSON.stringify(x)}catch(e){return String(x)}}).join(" ")},"*")}catch(e){}};["log","warn","error","info"].forEach(function(k){var o=console[k];console[k]=function(){P(k,arguments);if(o)o.apply(console,arguments)}});window.onerror=function(m){P("error",[m])};})();\ntry{${js.replace(/<\/script/gi, "<\\/script")}\n}catch(e){console.error(String(e&&e.message||e))}<\/script></body></html>`;
const playground = (): void => {
  const root = $("pg"), prev = $("pg-prev"), log = $("pg-log");
  const h = $<HTMLTextAreaElement>("pg-html"), c = $<HTMLTextAreaElement>("pg-css"), j = $<HTMLTextAreaElement>("pg-js");
  if (!root || !prev || !log || !h || !c || !j || !once(root)) return;
  const bar = root.querySelector<HTMLElement>(".pg-bar");
  if (bar) bar.hidden = false;
  let frame: HTMLIFrameElement | null = null, timer = 0;
  const status = $("pg-status");
  const run = (): void => {
    log.textContent = "";
    frame?.remove();
    frame = document.createElement("iframe");
    frame.setAttribute("sandbox", "allow-scripts");
    frame.title = tr("Результат", "Result");
    frame.srcdoc = frameDoc(h.value, c.value, j.value);
    prev.replaceChildren(frame);
  };
  window.addEventListener("message", (e) => {
    const d = e.data as { pg?: number; t?: string; a?: string } | null;
    if (!d || d.pg !== 1 || !frame || e.source !== frame.contentWindow) return;
    const line = document.createElement("span");
    line.className = "lg-" + (d.t ?? "log");
    line.textContent = (d.t === "error" ? "✖ " : d.t === "warn" ? "⚠ " : "› ") + (d.a ?? "") + "\n";
    log.append(line);
    while (log.childNodes.length > 200) log.firstChild?.remove();
  });
  const fill = (p: { html: string; css: string; js: string }): void => { h.value = p.html; c.value = p.css; j.value = p.js; run(); };
  $("pg-run")?.addEventListener("click", run);
  [h, c, j].forEach((t) => t.addEventListener("input", () => { clearTimeout(timer); timer = window.setTimeout(run, 700); }));
  $<HTMLSelectElement>("pg-preset")?.addEventListener("change", (e) => { const p = PRESETS.find((x) => x.id === (e.target as HTMLSelectElement).value); if (p) fill(p); });
  $("pg-copy")?.addEventListener("click", async () => {
    const code = L.b64enc(JSON.stringify({ h: h.value, c: c.value, j: j.value })).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    const url = location.origin + location.pathname + "#c=" + code;
    try { await navigator.clipboard.writeText(url); if (status) status.textContent = tr("Посилання скопійовано", "Link copied"); } catch { history.replaceState(null, "", "#c=" + code); if (status) status.textContent = tr("Посилання в адресному рядку", "The link is in the address bar"); }
    setTimeout(() => { if (status) status.textContent = ""; }, 2500);
  });
  const m = /^#c=([\w-]+)$/.exec(location.hash);
  if (m) { const s = L.b64dec(m[1].replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (m[1].length % 4)) % 4)); try { const o = JSON.parse(s ?? "") as { h?: string; c?: string; j?: string }; h.value = String(o.h ?? ""); c.value = String(o.c ?? ""); j.value = String(o.j ?? ""); } catch { /* пошкоджене посилання: лишається приклад */ } }
  run();
};

/* ---------- Тренажер друку ---------- */
const typing = (): void => {
  const root = $("ty"), target = $("ty-target"), input = $<HTMLTextAreaElement>("ty-input");
  if (!root || !target || !input || !once(root)) return;
  ["ty-chips", "ty-stats", "ty-actions"].forEach((id) => { const e = $(id); if (e) e.hidden = false; });
  input.hidden = false;
  let lang = "", cur = TYPING[0], t0 = 0, done = false;
  const best = get<Record<string, number>>("iteris-ty-best", {});
  const bestEl = $("ty-best");
  const pool = (): typeof TYPING => TYPING.filter((x) => !lang || x.lang === lang);
  const paint = (typed: string): void => {
    target.replaceChildren(...L.typingMarks(cur.code, typed).map((s, i) => { const e = document.createElement("span"); e.className = "ty-" + s; e.textContent = cur.code[i]; return e; }));
  };
  const stats = (typed: string): void => {
    const s = L.typingStats(cur.code, typed, t0 ? performance.now() - t0 : 1);
    $("ty-wpm")!.textContent = String(t0 ? s.wpm : 0); $("ty-acc")!.textContent = s.accuracy + "%";
    $("ty-time")!.textContent = t0 ? ((performance.now() - t0) / 1000).toFixed(1) + tr(" с", " s") : "0.0";
  };
  const fresh = (next: boolean): void => {
    if (next) { const p = pool(); cur = p[Math.floor(Math.random() * p.length)] ?? cur; }
    input.value = ""; t0 = 0; done = false; paint(""); stats(""); input.disabled = false; input.focus();
    if (bestEl) bestEl.textContent = best[cur.lang] ? best[cur.lang] + "" : "—";
  };
  input.addEventListener("input", () => {
    if (done) return;
    if (!t0) t0 = performance.now();
    let v = input.value;
    if (v.endsWith("\n")) { let k = v.length; while (cur.code[k] === " ") { v += " "; k++; } input.value = v; }
    paint(v); stats(v);
    if (L.typingStats(cur.code, v, 1).done) {
      done = true; input.disabled = true;
      const s = L.typingStats(cur.code, v, performance.now() - t0);
      if (s.accuracy >= 90 && s.wpm <= 400 && s.wpm > (best[cur.lang] ?? 0)) { best[cur.lang] = s.wpm; put("iteris-ty-best", best); if (bestEl) bestEl.textContent = String(s.wpm); }
    }
  });
  const tick = window.setInterval(() => { if (!document.body.contains(root)) clearInterval(tick); else if (t0 && !done) stats(input.value); }, 200);
  $("ty-new")?.addEventListener("click", () => fresh(true));
  $("ty-reset")?.addEventListener("click", () => fresh(false));
  $("ty-chips")?.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-lang]");
    if (!b) return;
    lang = b.dataset.lang ?? "";
    $("ty-chips")!.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    fresh(true);
  });
  fresh(false);
};

/* ---------- Інструменти ---------- */
const tools = (): void => {
  const root = $("tl");
  if (!root || !once(root)) return;
  const tabs = root.querySelector<HTMLElement>(".tl-tabs"), panels = Array.from(root.querySelectorAll<HTMLElement>(".tl-panel"));
  if (tabs) {
    tabs.hidden = false;
    const show = (id: string): void => { panels.forEach((p) => { p.hidden = p.dataset.panel !== id; }); tabs.querySelectorAll<HTMLElement>("button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tl === id))); };
    tabs.addEventListener("click", (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>("button[data-tl]"); if (b) show(b.dataset.tl as string); });
    show("rx");
  }
  const val = (id: string): string => ($<HTMLInputElement>(id)?.value ?? "");
  /* регулярні вирази */
  const rx = (): void => {
    const t = val("rx-t"), r = L.regexMatches(val("rx-p"), val("rx-f"), t), n = $("rx-n")!, h = $("rx-h")!, ol = $("rx-l")!;
    if (!r.ok) { n.textContent = r.err; n.className = "tl-err"; h.innerHTML = esc(t); ol.replaceChildren(); return; }
    n.className = ""; n.textContent = tr(`Збігів: ${r.matches.length}${r.truncated ? "+" : ""}`, `Matches: ${r.matches.length}${r.truncated ? "+" : ""}`);
    h.innerHTML = L.highlight(t.slice(0, L.RX_TEXT_MAX), r.matches) + (t.length > L.RX_TEXT_MAX ? " …" : "");
    ol.innerHTML = r.matches.slice(0, 30).map((m) => `<li><code>${esc(m.s)}</code> <small>@${m.i}${m.groups.length ? " · " + m.groups.map((g, i) => `$${i + 1}=${esc(g)}`).join(" ") : ""}</small></li>`).join("");
  };
  ["rx-p", "rx-f", "rx-t"].forEach((id) => $(id)?.addEventListener("input", rx)); rx();
  /* системи числення */
  const nb = (): void => {
    const r = L.convertBase(val("nb-v"), Number($<HTMLSelectElement>("nb-b")!.value) as 2 | 8 | 10 | 16), o = $("nb-o")!;
    o.innerHTML = r ? `<div><dt>2</dt><dd>${r.bin}</dd></div><div><dt>8</dt><dd>${r.oct}</dd></div><div><dt>10</dt><dd>${r.dec}</dd></div><div><dt>16</dt><dd>${r.hex}</dd></div>` : `<div class="tl-err">${tr("Некоректне число для цієї системи", "Not a valid number for this base")}</div>`;
  };
  ["nb-v", "nb-b"].forEach((id) => $(id)?.addEventListener("input", nb));
  /* колір */
  const cl = (src: string, fromPicker = false): void => {
    const c = L.parseColor(src), o = $("cl-o")!;
    if (!c) { o.innerHTML = `<div class="tl-err">${tr("Не розпізнано. Приклади: #FFE066, rgb(255,224,102), hsl(46,100%,70%)", "Not recognised. Examples: #FFE066, rgb(255,224,102), hsl(46,100%,70%)")}</div>`; return; }
    const hsl = L.rgbToHsl(c);
    $("cl-sw")!.style.background = L.toHex(c);
    if (!fromPicker) $<HTMLInputElement>("cl-pick")!.value = L.toHex(c).toLowerCase();
    o.innerHTML = `<div><dt>HEX</dt><dd>${L.toHex(c)}</dd></div><div><dt>RGB</dt><dd>${c.r}, ${c.g}, ${c.b}</dd></div><div><dt>HSL</dt><dd>${hsl[0]}, ${hsl[1]}%, ${hsl[2]}%</dd></div><div><dt>${tr("Контраст із чорним", "Contrast with black")}</dt><dd>${L.contrast(c, { r: 0, g: 0, b: 0 })}</dd></div><div><dt>${tr("Контраст із білим", "Contrast with white")}</dt><dd>${L.contrast(c, { r: 255, g: 255, b: 255 })}</dd></div>`;
  };
  $("cl-v")?.addEventListener("input", () => cl(val("cl-v")));
  $("cl-pick")?.addEventListener("input", () => { const v = val("cl-pick"); $<HTMLInputElement>("cl-v")!.value = v.toUpperCase(); cl(v, true); });
  /* Base64 і URL */
  root.querySelectorAll<HTMLElement>("button[data-b6]").forEach((b) => b.addEventListener("click", () => {
    const i = val("b6-i"), k = b.dataset.b6, o = $("b6-o")!;
    const r = k === "be" ? L.b64enc(i) : k === "bd" ? L.b64dec(i) : k === "ue" ? L.urlenc(i) : L.urldec(i);
    o.textContent = r ?? tr("Не вдалося розкодувати: некоректний вхід", "Could not decode: invalid input");
  }));
  /* JSON */
  root.querySelectorAll<HTMLElement>("button[data-js]").forEach((b) => b.addEventListener("click", () => {
    const r = L.jsonFormat(val("js-i"), Number(b.dataset.js)), o = $("js-o")!;
    o.className = "tl-pre" + (r.ok ? "" : " tl-err"); o.textContent = r.ok ? r.out : r.err;
  }));
  /* час */
  const ts = (): void => {
    const r = L.parseStamp(val("ts-v")), o = $("ts-o")!;
    o.innerHTML = r ? `<div><dt>ISO (UTC)</dt><dd>${r.iso}</dd></div><div><dt>${tr("Секунди", "Seconds")}</dt><dd>${r.sec}</dd></div><div><dt>${tr("Мілісекунди", "Milliseconds")}</dt><dd>${r.ms}</dd></div>` : `<div class="tl-err">${tr("Не розпізнано", "Not recognised")}</div>`;
  };
  $("ts-v")?.addEventListener("input", ts);
  const now = $("ts-now"); if (now) { now.hidden = false; now.addEventListener("click", () => { $<HTMLInputElement>("ts-v")!.value = String(Math.floor(Date.now() / 1000)); ts(); }); }
};

/* ---------- Задача дня ---------- */
const daily = (): void => {
  const root = $("daily"), codeEl = $("dz-code"), opts = $("dz-opts"), res = $("dz-res");
  if (!root || !codeEl || !opts || !res || !once(root)) return;
  const today = new Date(), more = $("dz-more"), streakEl = $("dz-streak");
  let idx = L.dailyIndex(today, PUZZLES.length), practice = false, answered = false;
  const saved = get<L.Streak | null>("iteris-daily", null);
  const paintStreak = (): void => { const s = get<L.Streak | null>("iteris-daily", null); if (streakEl && s && s.streak > 0) { streakEl.hidden = false; streakEl.textContent = "🔥 " + s.streak + tr(" дн.", " d"); } };
  const show = (): void => {
    const p = PUZZLES[idx]; answered = false;
    $("dz-lang")!.textContent = nm(p.lang);
    codeEl.textContent = p.code;
    opts.innerHTML = p.options.map((o, i) => `<button type="button" class="dz-opt" data-i="${i}"><code>${esc(o)}</code></button>`).join("");
    res.textContent = !practice && saved?.last === L.dayKey(today) ? tr("Сьогоднішню задачу вже розв'язано. Можна потренуватись на інших.", "Today's puzzle is already solved. You can practise on others.") : "";
  };
  opts.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-i]");
    if (!b || answered) return;
    answered = true;
    const p = PUZZLES[idx], i = Number(b.dataset.i), ok = i === p.answer;
    opts.querySelectorAll<HTMLButtonElement>("button").forEach((x) => { x.disabled = true; if (Number(x.dataset.i) === p.answer) x.classList.add("right"); });
    if (!ok) b.classList.add("wrong");
    let extra = "";
    if (ok && !practice) { const n = L.nextStreak(get<L.Streak | null>("iteris-daily", null), today); put("iteris-daily", n); paintStreak(); extra = " " + tr(`Серія: ${n.streak}.`, `Streak: ${n.streak}.`); }
    res.innerHTML = `<b>${ok ? tr("Правильно!", "Correct!") : tr("Не зовсім.", "Not quite.")}</b> ${esc(tr(p.why[0], p.why[1]))}${esc(extra)}`;
    if (more) more.hidden = false;
  });
  if (more) more.addEventListener("click", () => { practice = true; idx = (idx + 1 + Math.floor(Math.random() * (PUZZLES.length - 1))) % PUZZLES.length; more.hidden = true; show(); });
  paintStreak(); show();
};

/* ---------- Вікторини ---------- */
const quizzes = (): void => {
  const sec = $("quizzes"), run = $("qz-run");
  if (!sec || !run || !once(sec)) return;
  const best = get<Record<string, number>>("iteris-qz-best", {});
  const paintBest = (): void => sec.querySelectorAll<HTMLElement>("[data-best]").forEach((e) => { const b = best[e.dataset.best as string]; e.textContent = b === undefined ? "" : tr(`Ваш рекорд: ${b} з ${QUIZZES.find((q) => q.id === e.dataset.best)?.qs.length}`, `Your best: ${b} of ${QUIZZES.find((q) => q.id === e.dataset.best)?.qs.length}`); });
  sec.querySelectorAll<HTMLElement>(".qz-go").forEach((b) => { b.hidden = false; });
  paintBest();
  const start = (id: string): void => {
    const q = QUIZZES.find((x) => x.id === id);
    if (!q) return;
    let i = 0, ok = 0;
    const ask = (): void => {
      const x = q.qs[i];
      run.innerHTML = `<div class="qz-panel"><div class="qz-head"><b>${esc(tr(q.title[0], q.title[1]))}</b><span>${tr(`Питання ${i + 1} з ${q.qs.length}`, `Question ${i + 1} of ${q.qs.length}`)}</span></div><div class="hq-meter" aria-hidden="true"><i style="width:${Math.round((i / q.qs.length) * 100)}%"></i></div><h3>${esc(tr(x.q[0], x.q[1]))}</h3><div class="qz-opts">${x.options.map((o, k) => `<button type="button" class="dz-opt" data-k="${k}">${esc(tr(o[0], o[1]))}</button>`).join("")}</div><div class="qz-fb" aria-live="polite"></div></div>`;
      run.scrollIntoView({ behavior: "smooth", block: "nearest" });
      run.querySelector<HTMLElement>(".qz-opts")!.addEventListener("click", (e) => {
        const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-k]");
        if (!b || run.dataset.lock === String(i)) return;
        run.dataset.lock = String(i);
        const k = Number(b.dataset.k), right = k === x.answer;
        if (right) ok++;
        run.querySelectorAll<HTMLButtonElement>(".qz-opts button").forEach((y) => { y.disabled = true; if (Number(y.dataset.k) === x.answer) y.classList.add("right"); });
        if (!right) b.classList.add("wrong");
        const last = i === q.qs.length - 1;
        run.querySelector(".qz-fb")!.innerHTML = `<p><b>${right ? tr("Правильно!", "Correct!") : tr("Не зовсім.", "Not quite.")}</b> ${esc(tr(x.why[0], x.why[1]))}</p><button class="btn primary" type="button" id="qz-next">${last ? tr("Результат", "Result") : tr("Далі", "Next")}</button>`;
        $("qz-next")!.addEventListener("click", () => { i++; delete run.dataset.lock; if (i < q.qs.length) ask(); else finish(); });
      });
    };
    const finish = (): void => {
      const tier = L.tierOf(ok, q.qs.length);
      const msg = { top: tr("Блискуче! Ви знаєте тему.", "Brilliant! You know the topic."), good: tr("Добре! Ще трохи практики.", "Good! A little more practice."), ok: tr("Непогано. Варто повторити основи.", "Not bad. Worth reviewing the basics."), low: tr("Це лише початок. Спробуйте ще раз після уроків.", "This is only the start. Try again after some lessons.") }[tier];
      if (best[q.id] === undefined || ok > best[q.id]) { best[q.id] = ok; put("iteris-qz-best", best); paintBest(); }
      run.innerHTML = `<div class="qz-panel qz-done"><b class="qz-score">${ok} / ${q.qs.length}</b><p>${msg}</p><div class="dz-actions"><button class="btn primary" type="button" id="qz-again">${tr("Ще раз", "Again")}</button><button class="btn" type="button" id="qz-close">${tr("Закрити", "Close")}</button></div></div>`;
      $("qz-again")!.addEventListener("click", () => start(id)); $("qz-close")!.addEventListener("click", () => { run.innerHTML = ""; });
    };
    delete run.dataset.lock; ask();
  };
  sec.addEventListener("click", (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>("button.qz-go"); if (b) start(b.dataset.q as string); });
};

/* ---------- Розбір помилок ---------- */
const errors = (): void => {
  const root = $("er"), q = $<HTMLInputElement>("er-q"), chips = $("er-chips");
  if (!root || !q || !chips || !once(root)) return;
  (q.closest(".pf-search") as HTMLElement | null)?.removeAttribute("hidden");
  chips.hidden = false;
  const items = Array.from(root.querySelectorAll<HTMLElement>(".er-item")), cnt = $("er-n"), empty = $("er-empty");
  let lang = "";
  const run = (): void => {
    const words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
    let n = 0;
    items.forEach((it) => { const ok = words.every((w) => (it.dataset.q ?? "").includes(w)) && (!lang || it.dataset.l === lang); it.hidden = !ok; if (ok) n++; });
    if (cnt) cnt.textContent = words.length || lang ? String(n) : "";
    if (empty) empty.hidden = n > 0;
  };
  q.addEventListener("input", run);
  chips.addEventListener("click", (e) => { const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-l]"); if (!b) return; lang = b.dataset.l ?? ""; chips.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); run(); });
};

export function mountLabExtras(): void { compare(); playground(); typing(); tools(); daily(); quizzes(); errors(); }
