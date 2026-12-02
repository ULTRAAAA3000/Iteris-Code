// Підказка до завдання в інтерфейсі (jsdom): схована за замовчуванням, відкривається кліком, лишається відкритою після запуску, в інших курсів її немає.
// Запуск: npm run build && npm i --no-save jsdom && node tests/python-hints-ui.test.mjs
import { readFileSync, readdirSync } from "node:fs";
import { contentReply } from "./content-mock.mjs";
import { PYTHON_TASKS } from "../content/tasks/python/index.ts";
import { TASKS } from "../content/tasks/index.ts";

let JSDOM;
try { ({ JSDOM } = await import("jsdom")); } catch { console.log("Потрібен jsdom: npm i --no-save jsdom"); process.exit(1); }

const appFile = readdirSync(new URL("../dist/", import.meta.url)).find((f) => /^main-.*\.js$/.test(f));
const bundle = readFileSync(new URL("../dist/" + appFile, import.meta.url), "utf8");
const html = readFileSync(new URL("../dist/index.html", import.meta.url), "utf8").replace(/<script src="[^"]+"><\/script>/g, "").replace(/<script>[\s\S]*?<\/script>/g, (m) => (m.includes("__IC_WORKER__") ? "" : m));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const user = { id: "g1", email: "o@x.ua", name: "Олена", avatarUrl: null, isPro: false, proUntil: null, streak: 1 };

async function page(lesson) {
  const dom = new JSDOM(html, { url: "https://iteris-code.pages.dev/#/lesson/" + lesson, runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.__IC_PLAIN_EDITOR = true;
  const reply = (st, body) => ({ ok: st < 400, status: st, json: async () => body });
  w.fetch = async (url) => {
    if (url === "/api/me") return reply(200, { user });
    const cr = contentReply(url, user);
    if (cr) return reply(cr[0], cr[1]);
    if (url === "/api/auth/config") return reply(200, { clientId: null, turnstileSiteKey: null, mail: false });
    if (url === "/api/run") return reply(200, { passed: false, stdout: "x\n", results: [{ name: "Slug", passed: false, error: "не збігається" }] });
    if (url === "/api/progress") return reply(200, { lessonIds: [] });
    return reply(404, {});
  };
  try { Object.defineProperty(w, "crypto", { value: globalThis.crypto, configurable: true }); } catch {}
  w.eval(bundle);
  await sleep(80);
  return { w, $: (s) => w.document.querySelector(s) };
}

let ok = 0;
const t = (name, cond) => { if (!cond) { console.log("FAIL -", name); process.exitCode = 1; } else { ok++; console.log("ok  -", name); } };

const py = await page("python/8");
const d = py.$(".task-help");
const help = PYTHON_TASKS.find((x) => x.id === "python-slugify").help;
t("урок Python: під умовою є блок підказки <details> усередині умови завдання", !!d && d.tagName === "DETAILS" && !!py.$(".task-brief .task-help"));
t("за замовчуванням підказка закрита: умова й редактор видимі, текст підказки не розгорнуто", d?.open === false);
t("кнопка підписана «Підказка (за бажанням)»: видно, що відкривати її необов'язково", /Підказка \(за бажанням\)/.test(d?.querySelector("summary")?.textContent ?? ""));
t("текст підказки відповідає завданню python-slugify: усі абзаци на місці, розмітка <code> працює", [...d.querySelectorAll("p")].map((e) => e.innerHTML).join("|") === help.join("|") && !!d.querySelector("p code"));
const kids = [...py.$(".task-brief").children].map((e) => (e.classList.contains("task-help") ? "hint" : e.tagName));
const at = kids.indexOf("hint");
t("підказка стоїть після абзаців умови й перед рядком нагороди", at > 0 && kids.slice(0, at).filter((x) => x === "P").length === 2 && kids.slice(at + 1).join() === "P" && py.$(".task-brief > p:last-child")?.textContent.startsWith("Нагорода"));
t("редактор не зачеплено: заготовка Python на місці", py.$(".ws-plain")?.value.startsWith("title ="));

py.$(".task-help summary").click();
t("клік по кнопці відкриває підказку", py.$(".task-help").open === true);
py.$("[data-ws=run]").click();
await sleep(150);
t("після запуску коду підказка лишається відкритою (панель не перемальовується)", py.$(".task-help")?.open === true && !!py.$("#ws-term")?.textContent.includes("Slug"));

// Контрольний урок: будь-який безкоштовний курс, де підказок ще немає (вибираємо з даних, щоб тест не ламався, коли підказки з'являються в наступних курсах)
const bare = TASKS.find((x) => !x.premium && !x.help?.length);
if (bare) {
  const other = await page(bare.lesson);
  t(`курс без підказок (${bare.lesson}): блоку підказки немає, нічого не змінилося`, !other.$(".task-help") && !!other.$(".ws-tab"));
} else console.log("skip - усі курси вже мають підказки, контрольного уроку без підказок немає");

console.log(`\nПройдено перевірок інтерфейсу підказок: ${ok}`);
// Фоновий опитувач закритих курсів у застосунку (setInterval у main.ts) тримає jsdom живим, тож завершуємо процес явно, зберігаючи код виходу
process.exit(process.exitCode ?? 0);
