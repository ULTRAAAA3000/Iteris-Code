// Чиста логіка «Кабінету»: кроки сортувань, зростання складності, інтервальне повторення, таймер фокусу, добір ідей. Без DOM.
import { dayNumber } from "./lab-logic.ts";
import type { Card, Idea, IdeaTopic } from "./study-types.ts";

/* ---------- Сортування: послідовність операцій для анімації ---------- */
export type SortOp = { t: "cmp"; i: number; j: number } | { t: "swap"; i: number; j: number } | { t: "set"; i: number; v: number };
export const SORTS = ["bubble", "insertion", "selection", "merge", "quick"] as const;
export type SortId = (typeof SORTS)[number];

/** Усі операції, які виконає алгоритм над копією масиву; застосування `applyOps` дає відсортований масив */
export function sortOps(id: SortId, input: readonly number[]): SortOp[] {
  const a = [...input], ops: SortOp[] = [];
  const cmp = (i: number, j: number): boolean => { ops.push({ t: "cmp", i, j }); return a[i] > a[j]; };
  const swap = (i: number, j: number): void => { ops.push({ t: "swap", i, j }); [a[i], a[j]] = [a[j], a[i]]; };
  const n = a.length;
  if (id === "bubble") for (let e = n - 1; e > 0; e--) { let sw = false; for (let i = 0; i < e; i++) if (cmp(i, i + 1)) { swap(i, i + 1); sw = true; } if (!sw) break; }
  else if (id === "insertion") for (let i = 1; i < n; i++) for (let j = i; j > 0 && cmp(j - 1, j); j--) swap(j - 1, j);
  else if (id === "selection") for (let i = 0; i < n - 1; i++) { let m = i; for (let j = i + 1; j < n; j++) if (cmp(m, j)) m = j; if (m !== i) swap(i, m); }
  else if (id === "merge") {
    const rec = (lo: number, hi: number): void => {
      if (hi - lo < 1) return;
      const mid = (lo + hi) >> 1; rec(lo, mid); rec(mid + 1, hi);
      const L = a.slice(lo, mid + 1), R = a.slice(mid + 1, hi + 1); let i = 0, j = 0, k = lo;
      while (i < L.length && j < R.length) { ops.push({ t: "cmp", i: lo + i, j: mid + 1 + j }); const v = L[i] <= R[j] ? L[i++] : R[j++]; a[k] = v; ops.push({ t: "set", i: k++, v }); }
      while (i < L.length) { a[k] = L[i]; ops.push({ t: "set", i: k++, v: L[i++] }); }
      while (j < R.length) { a[k] = R[j]; ops.push({ t: "set", i: k++, v: R[j++] }); }
    };
    rec(0, n - 1);
  } else {
    const rec = (lo: number, hi: number): void => {
      if (lo >= hi) return;
      let p = lo; // схема Ломуто: опорний елемент останній, менші за нього збираються зліва
      for (let j = lo; j < hi; j++) if (cmp(hi, j)) { if (p !== j) swap(p, j); p++; }
      if (p !== hi) swap(p, hi);
      rec(lo, p - 1); rec(p + 1, hi);
    };
    rec(0, n - 1);
  }
  return ops;
}

/** Застосовує операції до копії масиву */
export function applyOps(input: readonly number[], ops: readonly SortOp[]): number[] {
  const a = [...input];
  for (const o of ops) { if (o.t === "swap") [a[o.i], a[o.j]] = [a[o.j], a[o.i]]; else if (o.t === "set") a[o.i] = o.v; }
  return a;
}
export const opCounts = (ops: readonly SortOp[]): { cmp: number; write: number } => ({ cmp: ops.filter((o) => o.t === "cmp").length, write: ops.filter((o) => o.t !== "cmp").length });

/** Детермінований «випадковий» масив з n різних значень (щоб однакове насіння давало однакову картину) */
export function shuffled(n: number, seed: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i + 1); let s = seed >>> 0 || 1;
  for (let i = n - 1; i > 0; i--) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/* ---------- Складність: скільки операцій при n елементах ---------- */
export const BIGO = ["1", "log", "n", "nlog", "n2", "2n", "n!"] as const;
export type BigOId = (typeof BIGO)[number];
export function opsAt(id: BigOId, n: number): number {
  switch (id) {
    case "1": return 1;
    case "log": return Math.log2(Math.max(n, 1));
    case "n": return n;
    case "nlog": return n * Math.log2(Math.max(n, 1));
    case "n2": return n * n;
    case "2n": return 2 ** n;
    default: { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; }
  }
}
/** Коротке число: тисячі з пробілом, мільйони як «1M», зовсім великі як порядок 10^k */
export function fmtOps(x: number): string {
  if (!isFinite(x)) return "∞";
  if (x >= 1e15) return "≈10^" + Math.floor(Math.log10(x));
  if (x >= 1e6) return (x / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
  if (x >= 1e4) return Math.round(x).toLocaleString("en-US").replace(/,/g, " ");
  return Number.isInteger(x) ? String(x) : x.toFixed(1);
}

/* ---------- Інтервальне повторення (скринька Лейтнера) ---------- */
export const BOX_DAYS = [0, 1, 3, 7, 14] as const;
export interface CardState { box: number; due: number }
export type Deck = Record<string, CardState>;
/** Відповідь «знаю»: наступна скринька; «ще ні»: назад у першу й знову сьогодні */
export function review(deck: Deck, id: string, ok: boolean, day: number): Deck {
  const box = ok ? Math.min((deck[id]?.box ?? 0) + 1, BOX_DAYS.length - 1) : 0;
  return { ...deck, [id]: { box, due: day + BOX_DAYS[box] } };
}
/** Картки до повторення: нові (ще без стану) і прострочені, спершу найнижчі скриньки */
export function dueCards(cards: readonly Card[], deck: Deck, day: number, topic = ""): Card[] {
  return cards.filter((c) => (!topic || c.topic === topic) && (!deck[c.id] || deck[c.id].due <= day))
    .sort((a, b) => (deck[a.id]?.box ?? -1) - (deck[b.id]?.box ?? -1));
}
export function deckStats(cards: readonly Card[], deck: Deck, day: number): { fresh: number; learning: number; known: number; due: number } {
  let fresh = 0, learning = 0, known = 0;
  for (const c of cards) { const s = deck[c.id]; if (!s) fresh++; else if (s.box >= BOX_DAYS.length - 1) known++; else learning++; }
  return { fresh, learning, known, due: dueCards(cards, deck, day).length };
}

/* ---------- Фокус-таймер ---------- */
export const fmtClock = (sec: number): string => { const s = Math.max(0, Math.round(sec)); return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
/** Журнал: ключ дня (YYYY-MM-DD) → хвилини. Останні 7 днів, найстаріший зліва */
export function weekTotals(log: Readonly<Record<string, number>>, today: Date): { key: string; min: number }[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (6 - i));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return { key, min: log[key] ?? 0 };
  });
}
export const addMinutes = (log: Readonly<Record<string, number>>, key: string, min: number): Record<string, number> => ({ ...log, [key]: (log[key] ?? 0) + min });

/* ---------- Ідеї проєктів ---------- */
export function filterIdeas(ideas: readonly Idea[], level: number, topic: IdeaTopic | ""): Idea[] {
  return ideas.filter((i) => (!level || i.level === level) && (!topic || i.topic === topic));
}
export const ideaOfDay = (ideas: readonly Idea[], d: Date): Idea => ideas[(dayNumber(d) * 7) % ideas.length];

/** Українська множина: 1 рядок, 2-4 рядки, 5-20 і 11-14 рядків */
export const plural = (n: number, f: readonly [one: string, few: string, many: string]): string => { const a = Math.abs(n) % 100, b = a % 10; return a > 10 && a < 20 ? f[2] : b === 1 ? f[0] : b >= 2 && b <= 4 ? f[1] : f[2]; };
