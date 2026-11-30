import { closedReason } from "./data.ts";
import { tr } from "./i18n.ts";
import { esc } from "./util.ts";

export function closedNotice(k: string): string {
  const r = closedReason(k);
  return r === undefined ? "" : `<div class="blk-note" role="alert"><b>${tr("Курс тимчасово недоступний", "This course is temporarily unavailable")}</b><span>${r ? esc(r) : tr("Ми виправляємо проблему й скоро його відкриємо.", "We are fixing a problem and will reopen it soon.")}</span></div>`;
}
