// Типи даних «Лабораторії» (інтерактивні сторінки платформи). Дані лежать у lab-data-code.ts і lab-data-learn.ts, логіка в lab-logic.ts.
/** Текст двома мовами: [українською, англійською] */
export type Bi = readonly [uk: string, en: string];

/** Мови порівняння синтаксису */
export const CMP_LANGS = ["python", "js", "go", "java", "c", "cpp", "php"] as const;
export type CmpLang = (typeof CMP_LANGS)[number];

/** Тема порівняння («Цикл від 1 до 5»): у кожній з CMP_LANGS цілий робочий фрагмент, що друкує однаковий результат */
export interface CmpTopic { id: string; title: Bi; note: Bi; out: string; code: Readonly<Record<CmpLang, string>> }

/** Задача «Що виведе код?»: 4 варіанти, один правильний (answer: індекс 0..3), why: пояснення. options: короткі, однакові в обох мовах */
export interface Puzzle { id: string; lang: string; code: string; options: readonly string[]; answer: number; why: Bi }

/** Фрагмент для тренажера друку: 1-6 коротких рядків реального коду */
export interface TypeSnippet { id: string; lang: string; code: string }

/** Питання вікторини: options мають 3-4 варіанти (двома мовами), answer: індекс правильного */
export interface QuizQ { q: Bi; options: readonly Bi[]; answer: number; why: Bi }
export interface Quiz { id: string; lang: string; title: Bi; qs: readonly QuizQ[] }

/** Розбір помилки: msg це дослівний текст помилки, bad/good: код із помилкою й виправлений */
export interface ErrItem { id: string; lang: string; msg: string; title: Bi; cause: Bi; fix: Bi; bad: string; good: string }

/** Професія: які навички й курси потрібні, id маршруту з /roadmaps (web, data, backend, systems) */
export interface Career { id: string; title: Bi; summary: Bi; skills: readonly Bi[]; courses: readonly string[]; route: string; daily: readonly Bi[] }
