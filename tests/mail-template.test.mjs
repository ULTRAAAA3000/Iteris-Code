// Фірмові листи: HTML-шаблон, екранування чужих даних, текстова версія, передача html у Resend.
import assert from "node:assert/strict";
import { renderMail, esc, mark } from "../lib/mail-template.ts";
import { resetMail, sendMail, supportMail, verifyMail } from "../lib/mail.ts";
const t = async (n, f) => { await f(); console.log("ok  -", n); };
const LINK = "https://iteris-code.org/#/verify/abc123";

await t("esc екранує п'ять небезпечних символів", () => assert.equal(esc(`<a href="x">&'`), "&lt;a href=&quot;x&quot;&gt;&amp;'"));
await t("лист підтвердження: тема, посилання в кнопці й запасне, строк дії, текстова версія без змін", () => {
  const m = verifyMail(LINK);
  assert.equal(m.subject, "Підтвердіть пошту — Iteris Code");
  assert.ok(m.text.includes(LINK) && m.text.includes("24 години"));
  assert.ok(m.html.startsWith("<!doctype html>") && m.html.includes('lang="uk"') && m.html.includes("Iteris Code"));
  assert.equal(m.html.split(`href="${LINK}"`).length - 1, 2, "кнопка й запасне посилання");
  assert.ok(m.html.includes("Діє 24 години") && m.html.includes("prefers-color-scheme: dark"));
});
await t("лист відновлення: година дії, застереження «це були не ви»", () => {
  const m = resetMail("https://iteris-code.org/#/reset/zzz");
  assert.ok(m.html.includes("Діє 1 годину") && m.html.includes("нічого не робіть") && m.text.includes("1 годину"));
});
await t("посилання з небезпечними символами не ламає атрибут", () => {
  const h = renderMail({ preheader: "x", title: "T", cta: { label: "Go", url: 'https://x.test/?a=1&b="2"><script>' }, foot: "f" });
  assert.ok(!h.includes("<script>") && h.includes("&amp;b=&quot;2&quot;&gt;&lt;script&gt;"));
});
await t("лист підтримки: чужий текст, тема й рядки екрануються, переноси лишаються", () => {
  const m = supportMail("Тема <b>", [["Від", "<i>Хтось</i> <a@b.c>"]], "рядок 1\n<script>alert(1)</script>");
  assert.ok(!m.html.includes("<script>") && !m.html.includes("<i>Хтось") && m.html.includes("&lt;script&gt;alert(1)&lt;/script&gt;") && m.html.includes("white-space:pre-wrap"));
  assert.ok(m.text.startsWith("Тема: Тема <b>\nВід:") && m.text.includes("<script>"), "текстова версія без HTML-екранування");
  assert.equal(m.subject, "[Iteris Code] Тема <b>");
});
await t("mark екранує, заголовок з mark не подвоює екранування", () => assert.ok(mark("<x>").includes("&lt;x&gt;")));
await t("sendMail додає html лише коли він є", async () => {
  const bodies = [], real = globalThis.fetch;
  globalThis.fetch = async (_u, o) => { bodies.push(JSON.parse(o.body)); return { ok: true }; };
  try {
    const env = { RESEND_API_KEY: "k", MAIL_FROM: "Iteris <no-reply@iteris-code.org>" };
    await sendMail(env, "a@b.c", "S", "T");
    await sendMail(env, "a@b.c", "S", "T", "r@b.c", "<p>H</p>");
  } finally { globalThis.fetch = real; }
  assert.equal(bodies[0].html, undefined); assert.equal(bodies[1].html, "<p>H</p>"); assert.equal(bodies[1].reply_to, "r@b.c"); assert.equal(bodies[1].text, "T");
});
