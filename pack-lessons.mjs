// Пакує тексти уроків для серверного коду: lib/lessons-packed.gen.ts (gzip → base64, чистий ASCII) і короткий зміст курсів.
// Навіщо: Cloudflare Pages відхиляє бандл Functions понад 25 МіБ, а esbuild усередині wrangler екранує кирилицю як \uXXXX (6 байт замість 2),
// тож «сирі» тексти 14 курсів займали ~19 МіБ. Упаковані вони займають ~3 МіБ. Читає це lib/lessons.ts.
// Запускається з build.mjs, а також перед npm test і npm run check (файл у .gitignore, у репозиторій не потрапляє).
import { gzipSync } from "node:zlib";
import { readFileSync, writeFileSync } from "node:fs";
import { LESSONS } from "./content/lessons.js";

const OUT = "lib/lessons-packed.gen.ts";
const meta = {}, packed = {};
for (const [k, list] of Object.entries(LESSONS)) {
  meta[k] = list.map((l) => ({ t: l.t, ...(l.ch ? { ch: l.ch } : {}), ...(l.adv ? { adv: true } : {}) }));
  packed[k] = gzipSync(Buffer.from(JSON.stringify(list)), { level: 9 }).toString("base64");
}
const text = `// Згенеровано pack-lessons.mjs з content/lessons.js. Не редагувати й не комітити: створюється під час npm run build, test і check.
export const LESSON_META: Record<string, { t: string; ch?: string; adv?: boolean }[]> = ${JSON.stringify(meta)};
export const LESSON_PACKED: Record<string, string> = ${JSON.stringify(packed)};
`;
let old = "";
try { old = readFileSync(OUT, "utf8"); } catch {}
if (old !== text) writeFileSync(OUT, text);
