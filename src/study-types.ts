// Типи даних «Кабінету» (шпаргалки, картки, ідеї проєктів). Дані лежать у study-data-*.ts, логіка в study-logic.ts.
import type { Bi } from "./lab-types.ts";
export type { Bi };

/** Рядок шпаргалки: code це команда чи фрагмент (однаковий в обох мовах), note: що він робить */
export interface SheetItem { code: string; note: Bi }
/** Шпаргалка: lang це ключ курсу з data.ts (python, js, git, bash, sql, html, css, go, cpp, php) */
export interface Sheet { id: string; lang: string; title: Bi; items: readonly SheetItem[] }

/** Картка для повторення: q запитання, a відповідь (коротко, 1-2 речення); topic це ключ курсу або "cs" для загальних понять */
export interface Card { id: string; topic: string; q: Bi; a: Bi }

export const IDEA_TOPICS = ["web", "data", "backend", "games", "tools", "automation"] as const;
export type IdeaTopic = (typeof IDEA_TOPICS)[number];
/** Ідея проєкту: level 1 новачок, 2 середній, 3 просунутий; langs ключі курсів; steps 3-5 кроків */
export interface Idea { id: string; title: Bi; summary: Bi; level: 1 | 2 | 3; topic: IdeaTopic; langs: readonly string[]; steps: readonly Bi[] }
