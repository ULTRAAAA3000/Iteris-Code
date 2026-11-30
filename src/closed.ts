import { closedReason } from "./data.ts";
import { tr } from "./i18n.ts";
import { esc } from "./util.ts";

export function closedNotice(k: string): string {
  const r = closedReason(k);
  return r === undefined ? "" : `<div class="blk-note" role="alert"><b>${tr("Курс тимчасово недоступний", "This course is temporarily unavailable")}</b><span>${r ? esc(r) : tr("Ми виправляємо проблему й скоро його відкриємо.", "We are fixing a problem and will reopen it soon.")}</span></div>`;
}

export function showClosedDialog(reason: string): void {
  document.querySelector(".cls-dlg")?.remove();
  const el = document.createElement("div");
  el.className = "lvl-up cls-dlg";
  el.setAttribute("role", "alertdialog");
  el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-label", tr("Курс тимчасово недоступний", "Course temporarily unavailable"));
  el.innerHTML = `<div class="lvl-up-card"><h2>${tr("Вибачте, курс тимчасово недоступний", "Sorry, this course is temporarily unavailable")}</h2>${reason ? `<p>${esc(reason)}</p>` : ""}<p>${tr("Ми вже працюємо над виправленням. Спробуйте трохи пізніше.", "We are already working on a fix. Please try again a little later.")}</p><button class="btn primary" type="button">${tr("Зрозуміло", "OK")}</button></div>`;
  const prev = document.activeElement as HTMLElement | null;
  const btn = el.querySelector("button") as HTMLButtonElement;
  const onKey = (e: KeyboardEvent): void => {
    if (e.key === "Escape") close();
    else if (e.key === "Tab") { e.preventDefault(); btn.focus(); }
  };
  function close(): void { el.remove(); document.removeEventListener("keydown", onKey); prev?.focus?.(); }
  el.addEventListener("click", (e) => { if (e.target === el) close(); });
  btn.addEventListener("click", close);
  document.addEventListener("keydown", onKey);
  document.body.appendChild(el);
  btn.focus();
}

export function guardClosedCourse(e: Event): void {
  const t = e.target as Element;
  const a = t.closest<HTMLAnchorElement>('a[href^="/lesson/"], a[href^="/en/lesson/"]');
  const tg = t.closest<HTMLElement>("[data-toggle]");
  const k = a ? /\/lesson\/([a-z]+)\//.exec(a.getAttribute("href") ?? "")?.[1] : tg?.dataset.toggle?.split(":")[0];
  const reason = k ? closedReason(k) : undefined;
  if (reason === undefined) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  showClosedDialog(reason);
}
