import assert from "node:assert/strict";
import { createVerify, generateKeyPairSync } from "node:crypto";

import { trafficData, resetGscToken } from "../lib/gsc.ts";

const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const pem = privateKey.export({ type: "pkcs8", format: "pem" });
const env = { GSC_CLIENT_EMAIL: "bot@proj.iam.gserviceaccount.com", GSC_PRIVATE_KEY: pem, GSC_SITE: "sc-domain:iteris-code.org" };
const NOW = Date.UTC(2026, 10, 29, 12);

let passed = 0;
const test = async (name, fn) => { resetGscToken(); await fn(); passed++; console.log("ok  -", name); };
const realFetch = globalThis.fetch;
const mock = (handler) => { const calls = []; globalThis.fetch = async (url, init) => { calls.push({ url: String(url), init }); return handler(String(url), init); }; return calls; };
const ok = (body) => new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
const rowsFor = (dims) => dims.length === 0 ? [{ clicks: 30, impressions: 1000, ctr: 0.03, position: 8.5 }]
  : dims[0] === "date" ? [{ keys: ["2026-11-02"], clicks: 20, impressions: 600, ctr: 0.03, position: 9 }, { keys: ["2026-11-01"], clicks: 10, impressions: 400, ctr: 0.025, position: 8 }]
  : [{ keys: [dims[0] + "-1"], clicks: 5, impressions: 50, ctr: 0.1, position: 3 }];
const gscHandler = (url, init) => url.startsWith("https://oauth2.googleapis.com/token") ? ok({ access_token: "tok-1", expires_in: 3600 }) : ok({ rows: rowsFor(JSON.parse(init.body).dimensions) });

await test("без налаштувань: configured=false і жодного запиту в мережу", async () => {
  const calls = mock(() => { throw new Error("no network"); });
  assert.deepEqual(await trafficData({}, NOW), { configured: false });
  assert.deepEqual(await trafficData({ GSC_CLIENT_EMAIL: "a", GSC_PRIVATE_KEY: "b" }, NOW), { configured: false });
  assert.equal(calls.length, 0);
});
await test("токен: підписаний RS256 JWT з потрібними полями, перевіряється відкритим ключем", async () => {
  const calls = mock(gscHandler);
  await trafficData(env, NOW);
  const tokenCall = calls.find((c) => c.url.startsWith("https://oauth2.googleapis.com/token"));
  const form = new URLSearchParams(String(tokenCall.init.body));
  assert.equal(form.get("grant_type"), "urn:ietf:params:oauth:grant-type:jwt-bearer");
  const [h, c, s] = form.get("assertion").split(".");
  const dec = (x) => JSON.parse(Buffer.from(x, "base64url").toString());
  assert.deepEqual(dec(h), { alg: "RS256", typ: "JWT" });
  assert.deepEqual([dec(c).iss, dec(c).scope, dec(c).aud, dec(c).iat, dec(c).exp], [env.GSC_CLIENT_EMAIL, "https://www.googleapis.com/auth/webmasters.readonly", "https://oauth2.googleapis.com/token", NOW / 1000, NOW / 1000 + 3600]);
  const v = createVerify("RSA-SHA256"); v.update(`${h}.${c}`);
  assert.ok(v.verify(publicKey, Buffer.from(s, "base64url")));
});
await test("ключ із буквальними \\n (як у змінній середовища) теж працює", async () => {
  mock(gscHandler);
  const r = await trafficData({ ...env, GSC_PRIVATE_KEY: pem.trim().replace(/\n/g, "\\n") }, NOW);
  assert.equal(r.error, undefined);
  assert.equal(r.totals.clicks, 30);
});
await test("запити: діапазон (кінець за 3 дні, 28 днів), ресурс у шляху, Bearer, 5 розрізів", async () => {
  const calls = mock(gscHandler);
  const r = await trafficData(env, NOW);
  const q = calls.filter((c) => c.url.includes("/searchAnalytics/query"));
  assert.equal(q.length, 5);
  assert.ok(q.every((c) => c.url === "https://www.googleapis.com/webmasters/v3/sites/sc-domain%3Aiteris-code.org/searchAnalytics/query"));
  assert.ok(q.every((c) => c.init.headers.authorization === "Bearer tok-1"));
  const body = JSON.parse(q[0].init.body);
  assert.deepEqual([body.startDate, body.endDate], ["2026-10-30", "2026-11-26"]);
  assert.deepEqual(q.map((c) => JSON.parse(c.init.body).dimensions).sort(), [[], ["country"], ["date"], ["page"], ["query"]]);
  assert.deepEqual(r.range, { start: "2026-10-30", end: "2026-11-26" });
});
await test("розбір відповіді: підсумки, дні за зростанням дати, ключі запитів/сторінок/країн", async () => {
  mock(gscHandler);
  const r = await trafficData(env, NOW);
  assert.deepEqual(r.totals, { clicks: 30, impressions: 1000, ctr: 0.03, position: 8.5 });
  assert.deepEqual(r.days.map((d) => d.date), ["2026-11-01", "2026-11-02"]);
  assert.equal(r.queries[0].key, "query-1");
  assert.equal(r.pages[0].key, "page-1");
  assert.equal(r.countries[0].key, "country-1");
});
await test("токен кешується між викликами", async () => {
  const calls = mock(gscHandler);
  await trafficData(env, NOW); await trafficData(env, NOW + 60_000);
  assert.equal(calls.filter((c) => c.url.startsWith("https://oauth2.googleapis.com/token")).length, 1);
});
await test("помилки Google не ламають сторінку й не розкривають секрети", async () => {
  mock((url) => url.startsWith("https://oauth2.googleapis.com/token") ? new Response("{}", { status: 400 }) : ok({}));
  let r = await trafficData(env, NOW);
  assert.deepEqual(r, { configured: true, error: "token_400" });
  resetGscToken();
  mock((url) => url.startsWith("https://oauth2.googleapis.com/token") ? ok({ access_token: "t" }) : new Response("no access", { status: 403 }));
  r = await trafficData(env, NOW);
  assert.deepEqual(r, { configured: true, error: "query_403" });
  resetGscToken();
  r = await trafficData({ ...env, GSC_PRIVATE_KEY: "not a key" }, NOW);
  assert.equal(r.configured, true); assert.ok(r.error);
  assert.ok(!JSON.stringify(r).includes("BEGIN"));
});

globalThis.fetch = realFetch;
console.log(`\nУсі перевірки Search Console пройдено: ${passed}`);
