// Чиста логіка «Лабораторії» (без DOM): регулярні вирази, системи числення, кольори, Base64/URL, JSON, час, тренажер друку, задача дня, серія днів.
// Усе тут перевіряється тестами без браузера (tests/lab.test.mjs); поведінка в lab-mount.ts лише підключає це до сторінки.
import { esc } from "./util.ts";

/* ---------- Регулярні вирази ---------- */
export interface Match { i: number; s: string; groups: string[] }
export type RxResult = { ok: true; matches: Match[]; truncated: boolean } | { ok: false; err: string };
export const RX_TEXT_MAX = 5000;
/** Усі збіги шаблону в тексті. Прапори чистяться, `g` додається завжди. Порожні збіги не зациклюють пошук */
export function regexMatches(pattern: string, flags: string, text: string, limit = 200): RxResult {
  if (!pattern) return { ok: true, matches: [], truncated: false };
  const fl = Array.from(new Set((flags.replace(/[^dgimsuy]/g, "") + "g").split(""))).join("");
  let re: RegExp;
  try { re = new RegExp(pattern, fl); } catch (e) { return { ok: false, err: (e as Error).message }; }
  const src = text.slice(0, RX_TEXT_MAX), out: Match[] = [];
  let m: RegExpExecArray | null, truncated = false;
  while ((m = re.exec(src))) {
    if (out.length >= limit) { truncated = true; break; }
    out.push({ i: m.index, s: m[0], groups: m.slice(1).map((g) => g ?? "") });
    if (m[0] === "") re.lastIndex++;
  }
  return { ok: true, matches: out, truncated };
}
/** Текст із позначеними збігами: <mark> навколо кожного, усе екранується */
export function highlight(text: string, matches: readonly Match[]): string {
  let pos = 0, h = "";
  for (const m of matches) {
    if (m.i < pos || m.s === "") continue;
    h += esc(text.slice(pos, m.i)) + "<mark>" + esc(m.s) + "</mark>";
    pos = m.i + m.s.length;
  }
  return h + esc(text.slice(pos));
}

/* ---------- Системи числення ---------- */
export interface Bases { bin: string; oct: string; dec: string; hex: string }
/** Число в системі base (2, 8, 10, 16) у всі системи; BigInt, тож великі числа не втрачають точності. null, якщо запис некоректний */
export function convertBase(input: string, base: 2 | 8 | 10 | 16): Bases | null {
  const s = input.trim().replace(/_/g, "").toLowerCase().replace(/^0[box]/, "");
  const ok = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-f]+$/ }[base];
  if (!s || !ok.test(s) || s.length > 64) return null;
  const pre = { 2: "0b", 8: "0o", 10: "", 16: "0x" }[base];
  const n = BigInt(pre + s);
  return { bin: n.toString(2), oct: n.toString(8), dec: n.toString(10), hex: n.toString(16).toUpperCase() };
}

/* ---------- Кольори ---------- */
export interface Color { r: number; g: number; b: number }
const clamp = (n: number, a: number, b: number): number => Math.min(b, Math.max(a, n));
/** #rgb, #rrggbb, rgb(r,g,b) або hsl(h,s%,l%) у RGB; null, якщо не розпізнано */
export function parseColor(input: string): Color | null {
  const s = input.trim().toLowerCase();
  let m = /^#?([0-9a-f]{3})$/.exec(s);
  if (m) return { r: parseInt(m[1][0] + m[1][0], 16), g: parseInt(m[1][1] + m[1][1], 16), b: parseInt(m[1][2] + m[1][2], 16) };
  m = /^#?([0-9a-f]{6})$/.exec(s);
  if (m) return { r: parseInt(m[1].slice(0, 2), 16), g: parseInt(m[1].slice(2, 4), 16), b: parseInt(m[1].slice(4, 6), 16) };
  m = /^rgb\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*\)$/.exec(s);
  if (m) { const [r, g, b] = [m[1], m[2], m[3]].map(Number); return r > 255 || g > 255 || b > 255 ? null : { r, g, b }; }
  m = /^hsl\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})%\s*[, ]\s*(\d{1,3})%\s*\)$/.exec(s);
  if (m) return hslToRgb(clamp(Number(m[1]), 0, 360), clamp(Number(m[2]), 0, 100), clamp(Number(m[3]), 0, 100));
  return null;
}
export function hslToRgb(h: number, s: number, l: number): Color {
  const S = s / 100, L = l / 100, k = (n: number): number => (n + h / 30) % 12, a = S * Math.min(L, 1 - L);
  const f = (n: number): number => Math.round(255 * (L - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))));
  return { r: f(0), g: f(8), b: f(4) };
}
export function rgbToHsl({ r, g, b }: Color): [number, number, number] {
  const R = r / 255, G = g / 255, B = b / 255, mx = Math.max(R, G, B), mn = Math.min(R, G, B), d = mx - mn, l = (mx + mn) / 2;
  let h = 0;
  if (d) h = mx === R ? ((G - B) / d) % 6 : mx === G ? (B - R) / d + 2 : (R - G) / d + 4;
  return [Math.round((h * 60 + 360) % 360), Math.round(d ? (d / (1 - Math.abs(2 * l - 1))) * 100 : 0), Math.round(l * 100)];
}
export const toHex = ({ r, g, b }: Color): string => "#" + [r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("").toUpperCase();
const lum = ({ r, g, b }: Color): number => { const f = (v: number): number => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
/** Контраст двох кольорів за WCAG, від 1 до 21 */
export function contrast(a: Color, b: Color): number { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100; }

/* ---------- Base64, URL, JSON, час ---------- */
export const b64enc = (s: string): string => { const bytes = new TextEncoder().encode(s); let bin = ""; bytes.forEach((b) => { bin += String.fromCharCode(b); }); return btoa(bin); };
export function b64dec(s: string): string | null { try { const bin = atob(s.trim()); return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))); } catch { return null; } }
export const urlenc = (s: string): string => encodeURIComponent(s);
export function urldec(s: string): string | null { try { return decodeURIComponent(s); } catch { return null; } }
export function jsonFormat(s: string, indent: number | 0): { ok: true; out: string } | { ok: false; err: string } {
  try { return { ok: true, out: JSON.stringify(JSON.parse(s), null, indent || undefined) }; } catch (e) { return { ok: false, err: (e as Error).message }; }
}
export interface Stamp { iso: string; sec: number; ms: number }
/** Unix-час (секунди чи мілісекунди) або дата в записі ISO у три види; null, якщо не розпізнано */
export function parseStamp(input: string): Stamp | null {
  const s = input.trim();
  if (!s) return null;
  let d: Date;
  if (/^-?\d+(\.\d+)?$/.test(s)) { const n = Number(s); d = new Date(Math.abs(n) >= 1e12 ? n : n * 1000); } else d = new Date(s);
  const ms = d.getTime();
  return Number.isNaN(ms) || Math.abs(ms) > 8.64e15 ? null : { iso: d.toISOString(), sec: Math.floor(ms / 1000), ms };
}

/* ---------- Тренажер друку ---------- */
export interface TypeStats { correct: number; typed: number; accuracy: number; wpm: number; done: boolean }
/** Швидкість у словах за хвилину (5 символів = слово), точність у відсотках, ознака завершення */
export function typingStats(target: string, typed: string, ms: number): TypeStats {
  let correct = 0;
  for (let i = 0; i < typed.length && i < target.length; i++) if (typed[i] === target[i]) correct++;
  const min = Math.max(ms, 1) / 60000;
  return { correct, typed: typed.length, accuracy: typed.length ? Math.round((correct / typed.length) * 100) : 100, wpm: Math.round(correct / 5 / min), done: typed.length >= target.length };
}
/** Стан кожного символу: «ok» вірно, «bad» помилка, «cur» поточний, «todo» ще попереду */
export function typingMarks(target: string, typed: string): ("ok" | "bad" | "cur" | "todo")[] {
  return Array.from(target, (c, i) => (i < typed.length ? (typed[i] === c ? "ok" : "bad") : i === typed.length ? "cur" : "todo"));
}

/* ---------- Задача дня й серія ---------- */
export const dayKey = (d: Date): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const dayNumber = (d: Date): number => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
/** Номер задачі дня: однаковий для всіх протягом доби й змінюється щодня (11 взаємно просте з розумними розмірами набору) */
export const dailyIndex = (d: Date, n: number): number => (n <= 0 ? 0 : (dayNumber(d) * 11) % n);
export interface Streak { last: string; streak: number }
/** Серія днів: той самий день не додає, наступний продовжує, пропуск скидає до 1 */
export function nextStreak(prev: Streak | null, today: Date): Streak {
  const t = dayKey(today);
  if (prev && prev.last === t) return prev;
  const y = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  return { last: t, streak: prev && prev.last === dayKey(y) ? prev.streak + 1 : 1 };
}

/* ---------- Вікторини ---------- */
export type Tier = "top" | "good" | "ok" | "low";
export const tierOf = (correct: number, total: number): Tier => { const p = total ? correct / total : 0; return p >= 0.9 ? "top" : p >= 0.7 ? "good" : p >= 0.4 ? "ok" : "low"; };
