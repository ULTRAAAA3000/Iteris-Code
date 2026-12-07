// Закрита сторінка /admin: аналітика для власника (воронка, реєстрації, активність, утримання) і список акаунтів із поштами.
// Дані дають /api/admin/stats (лише кількості) і /api/admin/users (персональні дані, лише адміну).
// Для всіх інших API відповідає 404, тому сторінка показує «не знайдено». У пошуковики не потрапляє (noindex, немає в sitemap).
import { api, post } from "./auth.ts";
import { C } from "./data.ts";
import { BANNERS } from "./data/banners.ts";
import { escA, pl } from "./util.ts";

interface DayCount { day: string; count: number }
interface Stats {
  generatedAt: string;
  totals: { users: number; publicProfiles: number; reports: number };
  funnel: { registered: number; onboarded: number; firstLesson: number; firstTask: number; returned: number; habit: number };
  signups: DayCount[];
  dau: DayCount[];
  retention: { d1: { cohort: number; returned: number }; d7: { cohort: number; returned: number } };
  courses: { course: string; chosen: number; learning: number; lessons: number; advanced: number; reach5: number; reach20: number }[];
  tasks: TaskStat[];
  levels: { key: string; count: number }[];
  goals: { key: string; count: number }[];
  methods: { key: string; count: number }[];
  activity: { today: number; week: number; month: number; lessonsDone: number; submissions: number; passed: number; support: number; verified: number };
}

interface TaskStat { id: string; attempts: number; users: number; solved: number }

interface AdminUser {
  email: string; name: string | null; nick: string | null; createdAt: string | null; lastActiveAt: string | null;
  method: "password" | "social"; verified: boolean;
  courses: string[]; level: string | null; progress: { course: string; lessons: number }[]; xp: number; lessons: number; tasks: number; blocked: boolean;
}
interface UserDetails extends AdminUser {
  goal: number | null; isPro: boolean; proUntil: string | null; advanced: string[];
  recentXp: { amount: number; reason: string; ref: string; at: string | null }[];
  recentTasks: { task: string; passed: boolean; at: string | null }[];
  support: { topic: string; message: string; at: string | null }[];
  banners: string[]; bannersGiven: string[];
}
interface SupportItem { id: string; name: string | null; email: string; topic: string; message: string; at: string | null; registered: boolean; done: boolean }
interface ReportItem { nick: string; count: number; reasons: string; at: string | null; email: string | null; isPublic: boolean }
interface SystemInfo { counts: Record<string, number>; flags: Record<string, boolean>; log: { action: string; target: string; detail: string | null; at: string | null; admin: string | null }[] }
interface ActivityData { signups: { email: string; name: string | null; at: string | null; method: "password" | "social" }[]; recent: { kind: "lesson" | "task"; email: string; ref: string; ok: boolean; at: string | null }[] }
interface BillingData { active: number; pro: { email: string; until: string | null; active: boolean; subscription: boolean }[]; events: { name: string | null; provider: string; email: string | null; at: string | null }[]; byEvent: { name: string; count: number }[] }
interface LessonsData { courses: { course: string; first: number; last: number; maxLesson: number; drops: { lesson: number; lost: number }[] }[] }
interface SecurityData {
  signupsClosed: boolean; throttle: { prefix: string; active: number; maxCount: number }[]; signups: { hour: number; day: number }; blocked: number; staleUnverified: number;
  owners: { email: string; exists: boolean; verified: boolean; hasPassword: boolean }[];
  sensitive: { action: string; target: string; detail: string | null; at: string | null; admin: string | null }[];
}
interface GscRow { key: string; clicks: number; impressions: number; ctr: number; position: number }
type TrafficData = { configured: false } | { configured: true; error: string } | {
  configured: true; range: { start: string; end: string }; totals: { clicks: number; impressions: number; ctr: number; position: number };
  days: { date: string; clicks: number; impressions: number }[]; queries: GscRow[]; pages: GscRow[]; countries: GscRow[];
}
interface CoursesData { courses: { course: string; users: number; events: number; minutes: number; minutes30: number }[]; blocked: Record<string, { reason: string; at: string }>; gapMinutes: number }
interface UsersPage { total: number; users: AdminUser[] }

const TABS: [string, string][] = [["overview", "Огляд"], ["users", "Акаунти"], ["courses", "Курси"], ["activity", "Активність"], ["lessons", "Уроки"], ["billing", "Оплата"], ["traffic", "Трафік"], ["security", "Безпека"], ["support", "Підтримка"], ["reports", "Скарги"], ["system", "Система"]];

export const adminHtml = (): string => `<h1 class="adm-h">Керування</h1>
  <div class="adm-tabs" role="tablist" id="adm-tabs">${TABS.map(([k, l]) => `<button type="button" role="tab" class="btn small" data-tab="${k}" aria-selected="false">${l}</button>`).join("")}</div>
  <p class="adm-note" id="adm-msg" role="status"></p>
  <div id="adm-body" class="adm"><div class="card">Завантаження…</div></div>`;

const pct = (a: number, b: number): string => (b ? Math.round((a / b) * 100) + "%" : "—");

const bars = (rows: DayCount[]): string => {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return `<div class="adm-bars" role="img" aria-label="Графік по днях">${rows.map((r, i) =>
    `<div class="adm-bar" title="${r.day}: ${r.count}"><i style="height:${Math.max(r.count ? 4 : 1, Math.round((r.count / max) * 100))}%"></i><span>${i % 5 === 0 || i === rows.length - 1 ? r.day.slice(8) : ""}</span></div>`).join("")}</div>`;
};

const courseName = (k: string): string => C[k]?.name ?? k;
const LEVELS: Record<string, string> = { beginner: "Новачок", intermediate: "Середній", advanced: "Досвідчений" };
const METHODS: Record<string, string> = { password: "Пошта й пароль", social: "Google / GitHub" };

/** Горизонтальні смужки «підпис — кількість»: частки рахуються від найбільшого значення */
const hbars = (rows: { label: string; count: number }[], total: number): string => {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return rows.length ? rows.map((r) => `<div class="adm-step"><div class="adm-row"><span>${escA(r.label)}</span><b>${r.count} <small>${pct(r.count, total)}</small></b></div><div class="adm-track"><i style="width:${Math.max(1, Math.round((r.count / max) * 100))}%"></i></div></div>`).join("") : `<p class="adm-note">Поки немає даних.</p>`;
};

export const coursesTableHtml = (rows: Stats["courses"]): string => rows.length
  ? `<div class="adm-tbl-wrap"><table class="adm-tbl"><thead><tr><th>Мова</th><th>Обрали</th><th>Вчаться</th><th>5+ уроків</th><th>20+ уроків</th><th>Пройдено уроків</th><th>На просунутому</th></tr></thead><tbody>${rows.map((c) =>
    `<tr><td class="adm-email">${escA(courseName(c.course))}</td><td>${c.chosen}</td><td>${c.learning}</td><td>${c.reach5}</td><td>${c.reach20}</td><td>${c.lessons}</td><td>${c.advanced}</td></tr>`).join("")}</tbody></table></div>`
  : `<p class="adm-note">Поки ніхто не обрав мову.</p>`;

/** Завдання: найпопулярніші за спробами і найважчі (де мало хто з тих, хто пробував, розв'язав; беремо лише завдання з ≥3 людьми) */
const taskTable = (rows: TaskStat[]): string => rows.length
  ? `<div class="adm-tbl-wrap"><table class="adm-tbl"><thead><tr><th>Завдання</th><th>Спроб</th><th>Людей</th><th>Розв'язали</th></tr></thead><tbody>${rows.map((t) =>
    `<tr><td class="adm-email">${escA(t.id)}</td><td>${t.attempts}</td><td>${t.users}</td><td>${t.solved} <small>${pct(t.solved, t.users)}</small></td></tr>`).join("")}</tbody></table></div>`
  : `<p class="adm-note">Поки немає даних.</p>`;
export const tasksHtml = (tasks: TaskStat[]): string => {
  const top = [...tasks].sort((a, b) => b.attempts - a.attempts).slice(0, 10);
  const hard = tasks.filter((t) => t.users >= 3).sort((a, b) => a.solved / a.users - b.solved / b.users || b.users - a.users).slice(0, 10);
  return `<section class="card"><h2>Завдання</h2><div class="adm-rets"><div><h3>Найбільше спроб</h3>${taskTable(top)}</div><div><h3>Найважчі (від 3 людей)</h3>${taskTable(hard)}</div></div></section>`;
};

export function adminStatsHtml(s: Stats): string {
  const f = s.funnel;
  const steps: [string, number][] = [
    ["Зареєструвались", f.registered],
    ["Налаштували шлях (онбординг)", f.onboarded],
    ["Пройшли перший урок", f.firstLesson],
    ["Склали перше завдання", f.firstTask],
    ["Повернулись у інший день", f.returned],
    ["Були активні 7+ днів", f.habit],
  ];
  const ret = (label: string, r: { cohort: number; returned: number }): string =>
    `<div class="adm-ret"><b>${pct(r.returned, r.cohort)}</b><span>${label}</span><small>${r.returned} із ${r.cohort}${r.cohort < 20 ? ", мало даних" : ""}</small></div>`;
  return `
    <div class="adm-grid">
      <div class="card adm-tot"><b>${s.totals.users}</b><span>${pl(s.totals.users, "акаунт", "акаунти", "акаунтів")}</span></div>
      <div class="card adm-tot"><b>${s.totals.publicProfiles}</b><span>відкритих профілів</span></div>
      <div class="card adm-tot"><b>${s.totals.reports}</b><span>скарг на профілі</span></div>
    </div>
    <section class="card"><h2>Воронка</h2>
      ${steps.map(([l, n]) => `<div class="adm-step"><div class="adm-row"><span>${l}</span><b>${n} <small>${pct(n, f.registered)}</small></b></div><div class="adm-track"><i style="width:${f.registered ? Math.max(1, Math.round((n / f.registered) * 100)) : 0}%"></i></div></div>`).join("")}
    </section>
    <section class="card"><h2>Активність</h2><div class="adm-grid">
      <div class="adm-tot"><b>${s.activity.today}</b><span>сьогодні</span></div>
      <div class="adm-tot"><b>${s.activity.week}</b><span>за 7 днів</span></div>
      <div class="adm-tot"><b>${s.activity.month}</b><span>за 30 днів</span></div>
      <div class="adm-tot"><b>${s.activity.lessonsDone}</b><span>уроків пройдено</span></div>
      <div class="adm-tot"><b>${s.activity.submissions}</b><span>відправок завдань${s.activity.submissions ? `, ${pct(s.activity.passed, s.activity.submissions)} успішних` : ""}</span></div>
      <div class="adm-tot"><b>${s.activity.support}</b><span>звернень у підтримку</span></div>
    </div></section>
    <section class="card"><h2>Що вивчають</h2><p class="adm-note">«Обрали» — мови з онбордингу. «Вчаться» — люди, які пройшли хоча б один урок. Різниця показує, що лише зацікавило, а що справді почали.</p>
      ${coursesTableHtml(s.courses)}</section>
    ${tasksHtml(s.tasks ?? [])}
    <section class="card"><h2>Обрані мови</h2>${hbars(s.courses.filter((c) => c.chosen).sort((a, b) => b.chosen - a.chosen).map((c) => ({ label: courseName(c.course), count: c.chosen })), s.funnel.onboarded)}</section>
    <section class="card"><h2>Рівень і ціль</h2><div class="adm-rets">
      <div><h3>Рівень при старті</h3>${hbars(s.levels.map((l) => ({ label: LEVELS[l.key] ?? l.key, count: l.count })), s.funnel.onboarded)}</div>
      <div><h3>Ціль на день</h3>${hbars(s.goals.map((g) => ({ label: `${g.key} ${pl(Number(g.key), "крок", "кроки", "кроків")}`, count: g.count })), s.goals.reduce((n, g) => n + g.count, 0))}</div>
      <div><h3>Спосіб входу</h3>${hbars(s.methods.map((m) => ({ label: METHODS[m.key] ?? m.key, count: m.count })), s.totals.users)}</div>
    </div></section>
    <section class="card"><h2>Утримання</h2><div class="adm-rets">${ret("повернулись наступного дня (D1)", s.retention.d1)}${ret("повернулись через 7 днів (D7)", s.retention.d7)}</div>
      <p class="adm-note">Рахуємо людей, зареєстрованих не пізніше за відповідний термін. Активність: урок, завдання або XP.</p></section>
    <section class="card"><h2>Реєстрації за 30 днів</h2>${bars(s.signups)}</section>
    <section class="card"><h2>Активні за день (14 днів)</h2>${bars(s.dau)}</section>
    <p class="adm-note">Оновлено ${new Date(s.generatedAt).toLocaleString("uk-UA")}. Зведення вище містить лише кількості.</p>`;
}

const dateOf = (s: string | null): string => {
  if (!s) return "—";
  const d = new Date(s.includes("T") ? s : s.replace(" ", "T") + "Z");
  return isNaN(d.getTime()) ? "—" : d.toLocaleDateString("uk-UA");
};

/** Усі значення від користувачів (пошта, ім'я, нік) екрануємо: ім'я може містити розмітку */
export const userRowHtml = (u: AdminUser): string =>
  `<tr class="adm-user" data-email="${escA(u.email)}" tabindex="0"><td class="adm-email">${escA(u.email)}${u.blocked ? " <b>(заблоковано)</b>" : ""}</td><td>${escA(u.name) || "—"}</td><td>${u.nick ? escA(u.nick) : "—"}</td>`
  + `<td>${u.method === "password" ? "Пошта й пароль" : "Google / GitHub"}</td>`
  + `<td>${u.verified ? "так" : "<b>ні</b>"}</td>`
  + `<td>${u.courses.length ? u.courses.map((k) => escA(courseName(k))).join(", ") : "—"}</td><td>${u.level ? escA(LEVELS[u.level] ?? u.level) : "—"}</td>`
  + `<td>${u.progress.length ? u.progress.slice(0, 3).map((p) => `${escA(courseName(p.course))} ${p.lessons}`).join(", ") : "—"}</td>`
  + `<td>${u.xp}</td><td>${u.lessons}</td><td>${u.tasks}</td><td>${dateOf(u.createdAt)}</td><td>${dateOf(u.lastActiveAt)}</td></tr>`;

const btn = (act: string, label: string, attrs = ""): string => `<button type="button" class="btn small" data-act="${act}"${attrs}>${label}</button>`;

export const userCardHtml = (u: UserDetails): string => {
  const list = (items: string[]): string => items.length ? `<ul class="adm-list">${items.map((i) => `<li>${i}</li>`).join("")}</ul>` : `<p class="adm-note">Поки немає.</p>`;
  const chips = [u.blocked ? "<b>заблоковано</b>" : "", u.isPro ? `Pro${u.proUntil ? ` до ${dateOf(u.proUntil)}` : ""}` : "", u.verified ? "" : "<b>пошта не підтверджена</b>"].filter(Boolean).join(" · ");
  return `<div class="adm-card" data-email="${escA(u.email)}"><h3>${escA(u.email)}</h3>
    <p class="adm-note">${escA(u.name) || "без імені"}${u.nick ? ` · @${escA(u.nick)}` : ""} · реєстрація ${dateOf(u.createdAt)} · остання активність ${dateOf(u.lastActiveAt)}${u.goal ? ` · ціль ${u.goal} на день` : ""}${u.advanced.length ? ` · просунутий: ${u.advanced.map((k) => escA(courseName(k))).join(", ")}` : ""}${chips ? ` · ${chips}` : ""}</p>
    <div class="adm-acts">${u.blocked ? btn("unblock", "Розблокувати") : btn("block", "Заблокувати")}${btn("logout", "Вийти з усіх пристроїв")}${u.verified ? "" : btn("verify", "Підтвердити пошту")}${btn("pro", "Видати Pro")}${u.isPro ? btn("pro_off", "Зняти Pro") : ""}${btn("xp", "Нарахувати XP")}${btn("reset", "Скинути курс")}${btn("delete", "Видалити акаунт")}</div>
    <div class="adm-banners"><h3>Банери</h3><p class="adm-note">Видати можна будь-який, зокрема ще не заслужений і той, що чекає на магазин. «Заслужений» відкрито досягненнями, знімається лише виданий запис.</p>
      <ul class="adm-bn">${BANNERS.map((b) => {
        const given = u.bannersGiven.includes(b.id), has = u.banners.includes(b.id);
        return `<li><span class="adm-bn-t">${escA(b.title)}${b.kind === "shop" ? " <small>(магазин)</small>" : ""}</span><span class="adm-note">${given ? "видано" : has ? "заслужений" : "немає"}</span>${given ? btn("banner_revoke", "Зняти", ` data-banner="${b.id}"`) : btn("banner_grant", has ? "Видати записом" : "Видати", ` data-banner="${b.id}"`)}</li>`;
      }).join("")}</ul></div>
    <div class="adm-rets">
      <div><h3>Останній XP</h3>${list(u.recentXp.map((x) => `${x.amount > 0 ? "+" : ""}${x.amount} ${escA(x.reason)} ${escA(x.ref.length > 20 ? "" : x.ref)} <small>${dateOf(x.at)}</small>`))}</div>
      <div><h3>Останні завдання</h3>${list(u.recentTasks.map((t) => `${t.passed ? "✓" : "✗"} ${escA(t.task)} <small>${dateOf(t.at)}</small>`))}</div>
      <div><h3>Звернення</h3>${list(u.support.map((m) => `<b>${escA(m.topic)}</b> <small>${dateOf(m.at)}</small><br>${escA(m.message)}`))}</div>
    </div></div>`;
};

const table = (head: string[], rows: string[][]): string => `<div class="adm-tbl-wrap"><table class="adm-tbl"><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;

export const activityHtml = (d: ActivityData): string =>
  `<section class="card"><h2>Нові акаунти</h2>${d.signups.length ? table(["Коли", "Пошта", "Ім'я", "Вхід"], d.signups.map((s) => [dateOf(s.at), escA(s.email), escA(s.name) || "—", s.method === "password" ? "Пошта й пароль" : "Google / GitHub"])) : `<p class="adm-note">Поки нікого.</p>`}</section>
  <section class="card"><h2>Останні дії</h2>${d.recent.length ? table(["Коли", "Пошта", "Дія", "Що"], d.recent.map((r) => [dateOf(r.at), escA(r.email), r.kind === "lesson" ? "урок пройдено" : r.ok ? "завдання ✓" : "завдання ✗", escA(r.ref)])) : `<p class="adm-note">Поки немає дій.</p>`}</section>`;

export const billingHtml = (d: BillingData): string =>
  `<section class="card"><h2>Pro</h2><div class="adm-grid"><div class="adm-tot"><b>${d.active}</b><span>активних Pro</span></div><div class="adm-tot"><b>${d.pro.length - d.active}</b><span>із закінченим терміном</span></div></div>
    ${d.pro.length ? table(["Пошта", "До", "Підписка", "Стан"], d.pro.map((p) => [escA(p.email), p.until ? dateOf(p.until) : "без обмеження", p.subscription ? "є" : "—", p.active ? "активний" : "<b>закінчився</b>"])) : `<p class="adm-note">Pro поки ні в кого немає.</p>`}</section>
  <section class="card"><h2>Події оплати</h2>${d.byEvent.length ? `<p class="adm-note">${d.byEvent.map((e) => `${escA(e.name)}: ${e.count}`).join(" · ")}</p>` : ""}${d.events.length ? table(["Коли", "Подія", "Платіжка", "Пошта"], d.events.map((e) => [dateOf(e.at), escA(e.name ?? "—"), escA(e.provider), e.email ? escA(e.email) : "—"])) : `<p class="adm-note">Подій оплати немає.</p>`}</section>`;

export const lessonsHtml = (d: LessonsData): string =>
  `<section class="card"><h2>Де кидають курс</h2><p class="adm-note">Скільки людей пройшли перший і останній урок, з яких уроків відпадає найбільше (різниця між уроком і наступним). До 10 людей на першому уроці дані ненадійні.</p>
    ${d.courses.length ? table(["Курс", "Урок 1", `Останній урок`, "Найбільші втрати (урок: людей)"], d.courses.map((c) => [escA(courseName(c.course)) + (c.first < 10 ? " <small>(мало даних)</small>" : ""), String(c.first), `${c.maxLesson}: ${c.last}`, c.drops.length ? c.drops.map((x) => `${x.lesson}: −${x.lost}`).join(", ") : "—"])) : `<p class="adm-note">Прогресу поки немає.</p>`}</section>`;

const THROTTLE: Record<string, string> = { "reg-ip": "реєстрації з однієї адреси", mail: "листи на одну пошту", login: "спроби входу", "login-ip": "спроби входу з однієї адреси", support: "звернення в підтримку", report: "скарги", run: "запуски коду" };

export const securityHtml = (d: SecurityData): string =>
  `<section class="card"><h2>Реєстрація</h2><p>${d.signupsClosed ? "<b>Реєстрацію закрито.</b> Нові акаунти не створюються, наявні входять як завжди." : "Реєстрація відкрита."} За останню годину: ${d.signups.hour}, за добу: ${d.signups.day}.</p>
    <div class="adm-acts">${d.signupsClosed ? btn("signups_open", "Відкрити реєстрацію") : btn("signups_close", "Закрити реєстрацію", ' data-confirm="Закрити реєстрацію нових акаунтів?"')}${btn("logout_all", "Вийти всім з усіх пристроїв", ' data-confirm="Розлогінити ВСІХ, зокрема вас? Потрібно буде увійти знову."')}${btn("purge_unverified", "Видалити непідтверджені старші 30 днів", ' data-days="30" data-confirm="Видалити акаунти з паролем без підтвердженої пошти, старші 30 днів і без прогресу?"')}</div>
    <p class="adm-note">Зараз таких непідтверджених без прогресу старше 7 днів: ${d.staleUnverified}. Заблоковано: ${d.blocked}.</p></section>
  <section class="card"><h2>Власники</h2>${d.owners.length ? table(["Пошта", "Акаунт", "Пошта підтверджена", "Є пароль"], d.owners.map((o) => [escA(o.email), o.exists ? "є" : "<b>ще не створено</b>", o.verified ? "так" : "ні", o.hasPassword ? "так" : "ні"])) : `<p class="adm-note"><b>ADMIN_EMAILS</b> не задано.</p>`}</section>
  <section class="card"><h2>Обмеження частоти (зараз у дії)</h2>${d.throttle.length ? table(["Тип", "Активних лічильників", "Найбільше спроб"], d.throttle.map((t) => [escA(THROTTLE[t.prefix] ?? t.prefix), String(t.active), String(t.maxCount)])) : `<p class="adm-note">Активних обмежень немає.</p>`}</section>
  <section class="card"><h2>Чутливі дії</h2>${d.sensitive.length ? table(["Коли", "Хто", "Дія", "Над чим", "Деталі"], d.sensitive.map((l) => [dateOf(l.at), l.admin ? escA(l.admin) : "—", escA(ACTIONS[l.action] ?? l.action), escA(l.target), l.detail ? escA(l.detail) : "—"])) : `<p class="adm-note">Поки не було.</p>`}</section>`;

const gscRows = (rows: GscRow[], head: string): string => rows.length ? table([head, "Кліки", "Покази", "CTR", "Позиція"], rows.map((r) => [escA(r.key), String(r.clicks), String(r.impressions), `${(r.ctr * 100).toFixed(1)}%`, r.position.toFixed(1)])) : `<p class="adm-note">Даних немає.</p>`;

export const trafficHtml = (d: TrafficData): string => {
  if (!d.configured) return `<section class="card"><h2>Google Search Console</h2><p>Не підключено. Щоб побачити пошуковий трафік, створіть сервісний акаунт Google Cloud з доступом до Search Console API, додайте його пошту користувачем ресурсу в Search Console і задайте в Cloudflare Pages змінні <b>GSC_CLIENT_EMAIL</b>, <b>GSC_PRIVATE_KEY</b> і <b>GSC_SITE</b> (наприклад <b>sc-domain:iteris-code.org</b>).</p></section>`;
  if ("error" in d) return `<section class="card"><h2>Google Search Console</h2><p>Не вдалося отримати дані (${escA(d.error)}). Перевірте, що сервісний акаунт доданий до ресурсу в Search Console і що значення GSC_SITE збігається з ресурсом.</p></section>`;
  const max = Math.max(1, ...d.days.map((x) => x.clicks));
  return `<section class="card"><h2>Google Search Console</h2><p class="adm-note">Період ${escA(d.range.start)} — ${escA(d.range.end)} (Google віддає дані із затримкою кілька днів).</p>
    <div class="adm-grid"><div class="adm-tot"><b>${d.totals.clicks}</b><span>кліків</span></div><div class="adm-tot"><b>${d.totals.impressions}</b><span>показів</span></div><div class="adm-tot"><b>${(d.totals.ctr * 100).toFixed(1)}%</b><span>CTR</span></div><div class="adm-tot"><b>${d.totals.position.toFixed(1)}</b><span>середня позиція</span></div></div>
    ${d.days.length ? table(["День", "Кліки", "Покази", ""], d.days.map((x) => [escA(x.date), String(x.clicks), String(x.impressions), `<span class="adm-bar" style="width:${Math.round((x.clicks / max) * 100)}%"></span>`])) : ""}</section>
  <section class="card"><h2>Запити</h2>${gscRows(d.queries, "Запит")}</section>
  <section class="card"><h2>Сторінки</h2>${gscRows(d.pages, "Сторінка")}</section>
  <section class="card"><h2>Країни</h2>${gscRows(d.countries, "Країна")}</section>`;
};

const hm = (min: number): string => (min >= 60 ? `${Math.floor(min / 60)} год ${min % 60} хв` : `${min} хв`);

export const coursesHtml = (d: CoursesData): string => {
  const time = new Map(d.courses.map((c) => [c.course, c]));
  const keys = [...new Set([...Object.keys(C), ...d.courses.map((c) => c.course), ...Object.keys(d.blocked)])];
  const rows = keys.map((k) => {
    const t = time.get(k), b = d.blocked[k];
    return { k, t, b, order: (b ? -1e9 : 0) - (t?.minutes ?? 0) };
  }).sort((x, y) => x.order - y.order || x.k.localeCompare(y.k));
  return `<section class="card"><h2>Курси: час і доступ</h2>
    <p class="adm-note">Час оцінено за проміжками між пройденими уроками та відправками завдань: пауза понад ${d.gapMinutes} хв вважається перервою й не рахується, тож реальний час трохи більший. Закритий курс не віддає уроки, не запускає завдання й не приймає прогрес (це стосується й власників: щоб перевірити виправлення, відкрийте курс), а людям показується вікно «Вибачте, курс тимчасово недоступний» з причиною, без перезавантаження сторінки.</p>
    ${table(["Курс", "Людей", "Час усього", "За 30 днів", "У середньому на людину", "Доступ", ""], rows.map(({ k, t, b }) => [
      escA(courseName(k)), String(t?.users ?? 0), t ? hm(t.minutes) : "—", t ? hm(t.minutes30) : "—", t && t.users ? hm(Math.round(t.minutes / t.users)) : "—",
      b ? `<b>закрито</b>${b.reason ? `: ${escA(b.reason)}` : ""} <small>${dateOf(b.at)}</small>` : "відкрито",
      b ? `<button type="button" class="btn small" data-act="course_unblock" data-course="${escA(k)}">Відкрити курс</button>`
        : `<button type="button" class="btn small" data-act="course_block" data-course="${escA(k)}" data-prompt="Причина (її побачать люди), наприклад: ми виправляємо помилку в завданнях" data-confirm="Закрити курс ${escA(courseName(k))} для всіх користувачів?">Закрити курс</button>`,
    ]))}</section>`;
};

const TOPICS: Record<string, string> = { visual: "Візуал", bug: "Помилка", idea: "Ідея", other: "Інше" };
const REASONS: Record<string, string> = { spam: "спам", abuse: "образи", personal: "особисті дані", other: "інше" };

export const supportHtml = (d: { open: number; items: SupportItem[] }, status: string): string =>
  `<section class="card"><h2>Підтримка <small>(нових: ${d.open})</small></h2>
    <select id="adm-sup-status" class="adm-q" aria-label="Статус звернень">${[["open", "Нові"], ["done", "Опрацьовані"], ["all", "Усі"]].map(([k, l]) => `<option value="${k}"${k === status ? " selected" : ""}>${l}</option>`).join("")}</select>
    ${d.items.length ? d.items.map((m) => `<div class="adm-item"><div class="adm-row"><span><b>${escA(TOPICS[m.topic] ?? m.topic)}</b> · ${escA(m.email)}${m.name ? ` · ${escA(m.name)}` : ""}${m.registered ? "" : " · гість"}</span><small>${dateOf(m.at)}</small></div><p>${escA(m.message)}</p>${m.done ? btn("support_open", "Повернути в нові", ` data-id="${escA(m.id)}"`) : btn("support_done", "Опрацьовано", ` data-id="${escA(m.id)}"`)}</div>`).join("") : `<p class="adm-note">Звернень немає.</p>`}
  </section>`;

export const reportsHtml = (items: ReportItem[]): string =>
  `<section class="card"><h2>Скарги на профілі</h2>${items.length ? `<div class="adm-tbl-wrap"><table class="adm-tbl"><thead><tr><th>Нік</th><th>Скарг</th><th>Причини</th><th>Власник</th><th>Профіль</th><th>Остання</th><th></th></tr></thead><tbody>${items.map((r) =>
    `<tr><td class="adm-email">${escA(r.nick)}</td><td>${r.count}</td><td>${r.reasons.split(",").map((x) => escA(REASONS[x] ?? x)).join(", ")}</td><td>${r.email ? escA(r.email) : "—"}</td><td>${r.isPublic ? "відкритий" : "закритий"}</td><td>${dateOf(r.at)}</td><td>${r.isPublic ? `<button type="button" class="btn small" data-act="report_hide" data-nick="${escA(r.nick)}">Закрити профіль</button> ` : ""}<button type="button" class="btn small" data-act="report_dismiss" data-nick="${escA(r.nick)}">Відхилити скарги</button></td></tr>`).join("")}</tbody></table></div>` : `<p class="adm-note">Скарг немає.</p>`}</section>`;

const COUNTS: Record<string, string> = { users: "акаунтів", pro: "з Pro", blocked: "заблоковано", user_progress: "пройдених уроків", task_submissions: "відправок завдань", xp_events: "записів XP", support_messages: "звернень", reports: "скарг", payment_events: "подій оплати", admin_log: "дій у журналі" };
const FLAGS: Record<string, string> = { searchConsole: "Google Search Console", mail: "Листи (Resend)", turnstile: "Turnstile", google: "Вхід через Google", github: "Вхід через GitHub", billing: "Оплата (Lemon Squeezy)", supportEmail: "Копія звернень на пошту", adminEmails: "ADMIN_EMAILS" };
const ACTIONS: Record<string, string> = { course_block: "курс закрито", course_unblock: "курс відкрито", signups_close: "реєстрацію закрито", signups_open: "реєстрацію відкрито", logout_all: "вихід усіх з усіх пристроїв", purge_unverified: "видалено непідтверджені", block: "заблоковано", unblock: "розблоковано", logout: "вихід з усіх пристроїв", verify: "підтверджено пошту", pro: "Pro (днів)", xp: "XP", banner_grant: "видано банер", banner_revoke: "знято банер", reset: "скинуто курс", delete: "видалено акаунт", support_done: "звернення опрацьовано", support_open: "звернення повернуто", report_hide: "профіль закрито", report_dismiss: "скарги відхилено" };

export const systemHtml = (s: SystemInfo): string =>
  `<section class="card"><h2>Дані</h2><div class="adm-grid">${Object.entries(COUNTS).map(([k, l]) => `<div class="adm-tot"><b>${s.counts[k] ?? 0}</b><span>${l}</span></div>`).join("")}</div></section>
  <section class="card"><h2>Налаштування</h2><ul class="adm-list">${Object.entries(FLAGS).map(([k, l]) => `<li>${s.flags[k] ? "✓" : "✗"} ${l}</li>`).join("")}</ul><p class="adm-note">Показано лише чи задано налаштування, самих ключів тут немає.</p></section>
  <section class="card"><h2>Журнал дій</h2>${s.log.length ? `<div class="adm-tbl-wrap"><table class="adm-tbl"><thead><tr><th>Коли</th><th>Хто</th><th>Дія</th><th>Над чим</th><th>Деталі</th></tr></thead><tbody>${s.log.map((l) =>
    `<tr><td>${dateOf(l.at)}</td><td>${l.admin ? escA(l.admin) : "—"}</td><td>${escA(ACTIONS[l.action] ?? l.action)}</td><td class="adm-email">${escA(l.target)}</td><td>${l.detail ? escA(l.detail) : "—"}</td></tr>`).join("")}</tbody></table></div>` : `<p class="adm-note">Дій поки не було.</p>`}</section>`;

export const usersSectionHtml = (): string => `
  <section class="card" id="adm-users"><h2>Акаунти</h2>
    <input id="adm-q" class="adm-q" type="search" placeholder="Пошук за поштою, ім'ям або ніком" autocomplete="off" maxlength="100" aria-label="Пошук акаунтів">
    <select id="adm-course" class="adm-q" aria-label="Фільтр за мовою"><option value="">Усі мови</option>${Object.keys(C).map((k) => `<option value="${escA(k)}">${escA(C[k].name)}</option>`).join("")}</select>
    <select id="adm-status" class="adm-q" aria-label="Фільтр за статусом">${[["", "Усі акаунти"], ["pro", "З Pro"], ["blocked", "Заблоковані"], ["unverified", "Пошта не підтверджена"], ["inactive", "Неактивні 30+ днів"]].map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select>
    <div class="adm-tbl-wrap"><table class="adm-tbl"><thead><tr><th>Пошта</th><th>Ім'я</th><th>Нік</th><th>Вхід</th><th>Пошта підтверджена</th><th>Обрані мови</th><th>Рівень</th><th>Вчиться (уроків)</th><th>XP</th><th>Уроків</th><th>Завдань</th><th>Реєстрація</th><th>Остання активність</th></tr></thead><tbody id="adm-rows"></tbody></table></div>
    <p class="adm-note" id="adm-count">Завантаження…</p>
    <p class="adm-note">Натисніть на рядок, щоб відкрити картку акаунта. <a id="adm-csv" href="/api/admin/export" download>Завантажити CSV</a> (з поточним пошуком і фільтром)</p>
    <div id="adm-detail" aria-live="polite"></div>
    <button type="button" class="btn small" id="adm-more" style="display:none">Показати ще</button>
  </section>`;

async function mountUsers(root: HTMLElement): Promise<void> {
  const rows = root.querySelector<HTMLElement>("#adm-rows");
  const count = root.querySelector<HTMLElement>("#adm-count");
  const more = root.querySelector<HTMLButtonElement>("#adm-more");
  const input = root.querySelector<HTMLInputElement>("#adm-q");
  if (!rows || !count || !more || !input) return;
  const sel = root.querySelector<HTMLSelectElement>("#adm-course");
  const detail = root.querySelector<HTMLElement>("#adm-detail");
  const csv = root.querySelector<HTMLAnchorElement>("#adm-csv");
  let q = "", course = "", status = "", shown = 0, token = 0;
  const syncCsv = (): void => { if (csv) csv.href = `/api/admin/export?q=${encodeURIComponent(q)}&course=${encodeURIComponent(course)}&status=${encodeURIComponent(status)}`; };
  const openCard = async (email: string): Promise<void> => {
    if (!detail) return;
    detail.innerHTML = `<p class="adm-note">Завантаження…</p>`;
    const r = await api<UserDetails>(`/api/admin/user?email=${encodeURIComponent(email)}`);
    detail.innerHTML = r.ok && r.data ? userCardHtml(r.data) : `<p class="adm-note">Не вдалося відкрити картку.</p>`;
    detail.scrollIntoView?.({ block: "nearest" });
  };
  const open = (tr: HTMLElement): Promise<void> => (tr.dataset.email ? openCard(tr.dataset.email) : Promise.resolve());
  detail?.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("[data-act]");
    const email = b?.closest<HTMLElement>(".adm-card")?.dataset.email;
    if (!b || !email) return;
    void userAction(b.dataset.act ?? "", email, b.dataset.banner).then((done) => { if (done === "deleted") { detail.innerHTML = ""; void load(true); } else if (done) void openCard(email); });
  });
  rows.addEventListener("click", (e) => { const tr = (e.target as HTMLElement).closest<HTMLElement>("tr.adm-user"); if (tr) void open(tr); });
  rows.addEventListener("keydown", (e) => { if (e.key !== "Enter") return; const tr = (e.target as HTMLElement).closest<HTMLElement>("tr.adm-user"); if (tr) void open(tr); });
  const load = async (reset: boolean): Promise<void> => {
    const mine = ++token;   // відповідь на застарілий пошук ігноруємо
    syncCsv();
    if (reset) { shown = 0; rows.innerHTML = ""; more.style.display = "none"; count.textContent = "Завантаження…"; }
    const r = await api<UsersPage>(`/api/admin/users?q=${encodeURIComponent(q)}&course=${encodeURIComponent(course)}&status=${encodeURIComponent(status)}&offset=${shown}`);
    if (mine !== token) return;
    if (!r.ok || !r.data) { count.textContent = "Не вдалося завантажити список акаунтів."; return; }
    rows.insertAdjacentHTML("beforeend", r.data.users.map(userRowHtml).join(""));
    shown += r.data.users.length;
    count.textContent = r.data.total ? `Показано ${shown} із ${r.data.total}` : "Нікого не знайдено.";
    more.style.display = shown < r.data.total ? "" : "none";
  };
  let timer: ReturnType<typeof setTimeout> | undefined;
  input.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(() => { q = input.value.trim(); void load(true); }, 300); });
  sel?.addEventListener("change", () => { course = sel.value; void load(true); });
  const st = root.querySelector<HTMLSelectElement>("#adm-status");
  st?.addEventListener("change", () => { status = st.value; void load(true); });
  more.addEventListener("click", () => { void load(false); });
  await load(true);
}

const notify = (text: string): void => { const el = document.getElementById("adm-msg"); if (el) el.textContent = text; };

const ERRORS: Record<string, string> = { protected: "Цей акаунт захищено: дію над власниками виконати не можна", not_found: "Не знайдено", bad_request: "Некоректні дані", confirm_required: "Підтвердження не збіглося", forbidden: "Заборонено" };

async function send(body: Record<string, unknown>): Promise<boolean> {
  const r = await post<{ error?: string; count?: number }>("/api/admin/act", body);
  notify(r.ok ? (typeof r.data?.count === "number" ? `Готово: ${r.data.count}` : "Готово") : `Не вдалося: ${ERRORS[r.data?.error ?? ""] ?? "помилка"}`);
  return r.ok;
}

async function userAction(act: string, email: string, banner?: string): Promise<boolean | "deleted"> {
  const body: Record<string, unknown> = { action: act, email };
  if (banner) body.banner = banner;
  if (act === "block" || act === "logout") { if (!confirm(act === "block" ? `Заблокувати ${email}?` : `Вийти з усіх пристроїв: ${email}?`)) return false; }
  else if (act === "pro") { const d = Number(prompt("На скільки днів видати Pro? (1–3650)") ?? ""); if (!d) return false; body.days = d; }
  else if (act === "pro_off") { body.action = "pro"; body.days = 0; }
  else if (act === "xp") { const n = Number(prompt("Скільки XP? (від -1000 до 1000)") ?? ""); if (!n) return false; body.amount = n; }
  else if (act === "reset") { const c = (prompt("Курс для скидання (python, c, cpp, go, java, js…)") ?? "").trim(); if (!c || !confirm(`Скинути прогрес курсу ${c} для ${email}?`)) return false; body.course = c; }
  else if (act === "delete") { const t = prompt(`Видалення безповоротне. Введіть пошту акаунта: ${email}`); if (!t) return false; body.confirm = t; }
  const ok = await send(body);
  return ok && act === "delete" ? "deleted" : ok;
}

function listPanel<T>(box: HTMLElement, url: () => string, render: (d: T) => string): () => Promise<void> {
  const load = async (): Promise<void> => {
    const r = await api<T>(url());
    box.innerHTML = r.ok && r.data ? render(r.data) : `<div class="card">Не вдалося завантажити.</div>`;
  };
  box.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("[data-act]");
    if (!b) return;
    if (b.dataset.confirm && !confirm(b.dataset.confirm)) return;
    const reason = b.dataset.prompt ? prompt(b.dataset.prompt) : undefined;
    if (reason === null) return;
    void send({ action: b.dataset.act, id: b.dataset.id, nick: b.dataset.nick, course: b.dataset.course, reason, days: b.dataset.days ? Number(b.dataset.days) : undefined }).then((ok) => { if (ok) void load(); });
  });
  return load;
}

export async function mountAdmin(): Promise<void> {
  const el = document.getElementById("adm-body");
  if (!el) return;
  const r = await api<Stats>("/api/admin/stats");
  if (!(r.ok && r.data)) { el.innerHTML = `<div class="card">Сторінку не знайдено.</div>`; return; }
  const stats = r.data;
  el.innerHTML = TABS.map(([k]) => `<div id="adm-p-${k}" class="adm-panel" hidden></div>`).join("");
  const box = (k: string): HTMLElement => el.querySelector<HTMLElement>(`#adm-p-${k}`)!;
  let supStatus = "open";
  box("support").addEventListener("change", (e) => { const t = e.target as HTMLSelectElement; if (t.id === "adm-sup-status") { supStatus = t.value; void loaders.support(); } });
  const loaders: Record<string, () => Promise<void>> = {
    overview: async () => { box("overview").innerHTML = adminStatsHtml(stats); },
    users: async () => { box("users").innerHTML = usersSectionHtml(); await mountUsers(box("users")); },
    courses: listPanel<CoursesData>(box("courses"), () => "/api/admin/data?kind=courses", coursesHtml),
    activity: listPanel<ActivityData>(box("activity"), () => "/api/admin/data?kind=activity", activityHtml),
    lessons: listPanel<LessonsData>(box("lessons"), () => "/api/admin/data?kind=lessons", lessonsHtml),
    traffic: listPanel<TrafficData>(box("traffic"), () => "/api/admin/data?kind=traffic", trafficHtml),
    security: listPanel<SecurityData>(box("security"), () => "/api/admin/data?kind=security", securityHtml),
    billing: listPanel<BillingData>(box("billing"), () => "/api/admin/data?kind=billing", billingHtml),
    support: listPanel<{ open: number; items: SupportItem[] }>(box("support"), () => `/api/admin/support?status=${supStatus}`, (d) => supportHtml(d, supStatus)),
    reports: listPanel<{ items: ReportItem[] }>(box("reports"), () => "/api/admin/reports", (d) => reportsHtml(d.items)),
    system: listPanel<SystemInfo>(box("system"), () => "/api/admin/system", systemHtml),
  };
  const once = new Set(["overview", "users"]);
  const loaded = new Set<string>();
  const show = async (k: string): Promise<void> => {
    if (!loaders[k]) k = "overview";
    for (const [t] of TABS) { box(t).hidden = t !== k; document.querySelector(`[data-tab="${t}"]`)?.setAttribute("aria-selected", String(t === k)); }
    try { history.replaceState(null, "", "#" + k); } catch { /* без адреси вкладки */ }
    notify("");
    if (once.has(k) && loaded.has(k)) return;
    loaded.add(k);
    await loaders[k]();
  };
  document.getElementById("adm-tabs")?.addEventListener("click", (e) => { const t = (e.target as HTMLElement).closest<HTMLElement>("[data-tab]"); if (t?.dataset.tab) void show(t.dataset.tab); });
  await show(location.hash.slice(1) || "overview");
}
