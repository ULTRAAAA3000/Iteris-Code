// Поведінка сторінок платформи: вкладки маршрутів, відмітки прогресу (зберігаються в браузері), пошук у словнику й запитаннях. Усе необов'язкове: без цього коду сторінки читаються повністю.
import { estimate } from "./home-interactive.ts";
import { tr } from "./i18n.ts";

const load = (key: string): string[] => { try { const v = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(v) ? v.filter((x) => typeof x === "string") : []; } catch { return []; } };
const save = (key: string, ids: string[]): void => { try { localStorage.setItem(key, JSON.stringify(ids)); } catch { /* сховище недоступне: прогрес живе до перезавантаження */ } };

/** Відмітки: кожен контейнер [data-store] зберігає набір позначених кроків і малює смугу прогресу */
const checks = (): void => {
  document.querySelectorAll<HTMLElement>("[data-store]").forEach((box) => {
    if (box.dataset.ready) return;
    box.dataset.ready = "1";
    const key = box.dataset.store as string, ids = new Set(load(key));
    const inputs = Array.from(box.querySelectorAll<HTMLInputElement>("input[data-ck]"));
    const bar = box.querySelector<HTMLElement>(".ck-bar"), cnt = box.querySelector<HTMLElement>(".ck-count");
    const paint = (): void => {
      const n = inputs.filter((i) => i.checked).length, tot = inputs.length;
      if (bar) bar.style.width = (tot ? Math.round((n / tot) * 100) : 0) + "%";
      if (cnt) cnt.textContent = tr(`${n} з ${tot} ${box.dataset.uk ?? (box.dataset.n === "7" ? "днів" : "кроків")}`, `${n} of ${tot} ${box.dataset.en ?? (box.dataset.n === "7" ? "days" : "steps")}`);
      inputs.forEach((i) => i.closest(".rm-step")?.classList.toggle("done", i.checked));
    };
    inputs.forEach((i) => { i.checked = ids.has(i.dataset.ck as string); });
    paint();
    box.addEventListener("change", () => { save(key, inputs.filter((i) => i.checked).map((i) => i.dataset.ck as string)); paint(); });
  });
};

const roadmaps = (): void => {
  const root = document.getElementById("rm"), tabs = root?.querySelector<HTMLElement>(".rm-tabs");
  if (!root || !tabs || tabs.dataset.ready) return;
  tabs.dataset.ready = "1";
  tabs.hidden = false;
  const routes = Array.from(root.querySelectorAll<HTMLElement>(".rm-route"));
  const show = (id: string): void => {
    routes.forEach((r) => { r.hidden = r.dataset.route !== id; });
    tabs.querySelectorAll<HTMLElement>("button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.rm === id)));
  };
  tabs.addEventListener("click", (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>("button[data-rm]"); if (b) show(b.dataset.rm as string); });
  show(routes[0]?.dataset.route ?? "");
  const rng = document.getElementById("rm-hpw") as HTMLInputElement | null, val = document.getElementById("rm-hpw-v");
  rng?.addEventListener("input", () => {
    const h = Number(rng.value) || 1;
    if (val) val.textContent = String(h);
    root.querySelectorAll<HTMLElement>(".rm-time").forEach((t) => { t.textContent = tr(`≈ ${estimate(Number(t.dataset.n) || 0, h).weeks} тиж.`, `≈ ${estimate(Number(t.dataset.n) || 0, h).weeks} wk`); });
  });
};

/** Пошук у списку: показує елементи, у data-q яких є всі слова запиту; ховає порожні групи */
const search = (inputId: string, countId: string, emptyId: string, itemSel: string, groupSel?: string, group = (): string => ""): void => {
  const q = document.getElementById(inputId) as HTMLInputElement | null;
  if (!q || q.dataset.ready) return;
  q.dataset.ready = "1";
  (q.closest(".pf-search") as HTMLElement | null)?.removeAttribute("hidden");
  const items = Array.from(document.querySelectorAll<HTMLElement>(itemSel)), cnt = document.getElementById(countId), empty = document.getElementById(emptyId);
  const run = (): void => {
    const words = q.value.toLowerCase().split(/\s+/).filter(Boolean), g = group();
    let n = 0;
    items.forEach((it) => {
      const ok = words.every((w) => (it.dataset.q ?? "").includes(w)) && (!g || it.closest<HTMLElement>(groupSel ?? "")?.dataset.g === g);
      it.hidden = !ok;
      if (ok) n++;
    });
    if (groupSel) document.querySelectorAll<HTMLElement>(groupSel).forEach((gr) => { gr.hidden = !gr.querySelector(`${itemSel}:not([hidden])`); });
    if (cnt) cnt.textContent = words.length || g ? String(n) : "";
    if (empty) empty.hidden = n > 0;
  };
  q.addEventListener("input", run);
  (q as HTMLElement & { _run?: () => void })._run = run;
};

const faqChips = (): void => {
  const chips = document.getElementById("faq-chips");
  if (!chips || chips.dataset.ready) return;
  chips.dataset.ready = "1";
  chips.hidden = false;
  chips.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-g]");
    if (!b) return;
    chips.dataset.g = b.dataset.g ?? "";
    chips.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    (document.getElementById("faq-q") as (HTMLInputElement & { _run?: () => void }) | null)?._run?.();
  });
};

export function mountPlatformExtras(): void {
  checks();
  roadmaps();
  search("gl-q", "gl-n", "gl-empty", ".gl-item");
  search("faq-q", "faq-n", "faq-empty", ".fq-item", ".fq-group", () => document.getElementById("faq-chips")?.dataset.g ?? "");
  faqChips();
}
