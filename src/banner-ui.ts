// Банери профілю: спільна шапка (банер, аватарка, ім'я) для кабінету, публічної сторінки й налаштувань, вибір банера та запрошення друзів
import { api } from "./auth.ts";
import { BANNERS, bannerById, bannerSrc } from "./data/banners.ts";
import { toast } from "./ui.ts";
import { escA } from "./util.ts";

interface Head { banner?: string | null; ava: string; who: string; actions?: string; fx?: string; cls?: string }

/** Шапка-картка: широкий банер зверху, аватарка наполовину на ньому, нижче ім'я й дії. Без банера — стандартний градієнт. */
export function bannerHead(o: Head): string {
  const src = bannerSrc(o.banner);
  return `<section class="card bn-card${o.cls ? " " + o.cls : ""}">
    <div class="bn-cover${src ? " has-img" : ""}"${src ? ` style="background-image:url(${escA(src)})"` : ""}>${src ? "" : o.fx ?? ""}</div>
    <div class="bn-body"><div class="bn-ava">${o.ava}</div><div class="bn-who">${o.who}</div>${o.actions ? `<div class="bn-actions">${o.actions}</div>` : ""}</div>
  </section>`;
}

/** Сітка вибору банера: доступні клікаються, решта сірі з підказкою, як їх отримати */
export function bannerPicker(owned: string[], cur: string | null): string {
  const have = new Set(owned);
  const item = (id: string, title: string, desc: string, src: string, on: boolean, tag = ""): string =>
    `<label class="bn-pick${on ? "" : " locked"}"><input type="radio" name="banner" value="${escA(id)}"${(cur ?? "") === id ? " checked" : ""}${on ? "" : " disabled"}>
      <span class="bn-thumb"${src ? ` style="background-image:url(${escA(src)})"` : ""}>${on ? "" : `<i aria-hidden="true">🔒</i>`}</span>
      <b>${escA(title)}</b><small>${escA(tag || desc)}</small></label>`;
  const list = [...BANNERS].sort((a, b) => a.tier - b.tier);
  return `<div class="bn-grid" role="radiogroup" aria-label="Банер профілю">${item("", "Стандартний", "Без картинки", "", true)}${list.map((b) => item(b.id, b.title, b.desc, bannerSrc(b.id), have.has(b.id), have.has(b.id) ? "" : b.desc)).join("")}</div>`;
}

/** Блок «Запроси друга»: посилання підтягується окремо (код створюється при першому запиті) */
export const inviteBlock = (): string =>
  `<div class="bn-invite" id="bn-invite"><p class="dash-muted">Запросіть друга: коли він зареєструється за вашим посиланням, ви автоматично отримаєте банер «${escA(bannerById("desk")?.title ?? "")}».</p>
  <div class="bn-invite-row"><input id="bn-invite-url" type="text" readonly value="Завантаження…" aria-label="Ваше посилання-запрошення"><button class="btn small" type="button" id="bn-invite-copy" disabled>Скопіювати</button></div>
  <p class="dash-muted" id="bn-invite-n"></p></div>`;

export async function mountInvite(): Promise<void> {
  const inp = document.getElementById("bn-invite-url") as HTMLInputElement | null, btn = document.getElementById("bn-invite-copy") as HTMLButtonElement | null;
  if (!inp || !btn) return;
  const r = await api<{ code: string; count: number }>("/api/invite");
  if (!r.ok || !r.data?.code) { inp.value = "Не вдалося отримати посилання"; return; }
  const url = `${location.origin}/?ref=${r.data.code}`;
  inp.value = url;
  btn.disabled = false;
  btn.onclick = () => { void navigator.clipboard?.writeText(url).then(() => toast("Посилання скопійовано"), () => { inp.select(); }); };
  const n = document.getElementById("bn-invite-n");
  if (n) n.textContent = r.data.count ? `Друзів уже прийшло: ${r.data.count}` : "";
}
