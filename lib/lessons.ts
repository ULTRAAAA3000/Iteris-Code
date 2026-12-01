// Тексти уроків на сервері. Лежать упакованими (gzip → base64, див. pack-lessons.mjs), бо Cloudflare Pages не приймає бандл Functions понад 25 МіБ,
// а esbuild усередині wrangler екранує кирилицю як \uXXXX і роздуває сирі тексти втричі. Курс розпаковується за першим зверненням і живе в памʼяті ізоляту.
// Назви, глави й рівні (LESSON_META) лежать окремо без пакування: за ними рахуються прогрес, XP і структура курсів.
import { gunzipSync } from "fflate";
import type { Lesson } from "../src/types.ts";
import { LESSON_META, LESSON_PACKED } from "./lessons-packed.gen.ts";

export type LessonMeta = Pick<Lesson, "t" | "ch" | "adv">;

const has = (k: string): boolean => Object.prototype.hasOwnProperty.call(LESSON_META, k);
const decoded = new Map<string, Lesson[]>();

export const courseKeys = (): string[] => Object.keys(LESSON_META);
export const courseExists = (k: string): boolean => has(k);
/** Скільки уроків у курсі (0, якщо курсу немає) */
export const lessonCount = (k: string): number => (has(k) ? LESSON_META[k].length : 0);
/** Назва, глава й рівень кожного уроку курсу без тексту */
export const lessonMeta = (k: string): readonly LessonMeta[] | undefined => (has(k) ? LESSON_META[k] : undefined);

/** Повні уроки курсу або undefined, якщо курсу немає */
export function courseLessons(k: string): readonly Lesson[] | undefined {
  if (!has(k)) return undefined;
  let list = decoded.get(k);
  if (!list) {
    const bin = atob(LESSON_PACKED[k]), bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    list = JSON.parse(new TextDecoder().decode(gunzipSync(bytes))) as Lesson[];
    decoded.set(k, list);
  }
  return list;
}
