// «Код-друкарка» (чиста логіка, без DOM): фрагменти коду, підрахунок швидкості й точності, звання за результатом.
export interface Snippet { id: string; lang: string; code: string }

/** Короткі однорядкові фрагменти: легко друкувати на будь-якому пристрої, без табуляції й переносів */
export const SNIPPETS: readonly Snippet[] = [
  { id: "py-sum", lang: "Python", code: "total = sum(x * x for x in range(10))" },
  { id: "py-def", lang: "Python", code: "def greet(name): return f'Привіт, {name}!'" },
  { id: "js-map", lang: "JavaScript", code: "const ids = users.map((u) => u.id).filter(Boolean);" },
  { id: "js-fetch", lang: "JavaScript", code: "const res = await fetch('/api/me'); const me = await res.json();" },
  { id: "ts-type", lang: "TypeScript", code: "type User = { id: number; name: string; admin?: boolean };" },
  { id: "css-grid", lang: "CSS", code: ".cards { display: grid; gap: 16px; grid-template-columns: repeat(3, 1fr); }" },
  { id: "html-a", lang: "HTML", code: "<a href=\"/courses\" class=\"btn\">Усі курси</a>" },
  { id: "sql-sel", lang: "SQL", code: "SELECT name, COUNT(*) FROM tasks GROUP BY name ORDER BY 2 DESC;" },
  { id: "go-for", lang: "Go", code: "for i := 0; i < 5; i++ { fmt.Println(i * i) }" },
  { id: "rs-let", lang: "Rust", code: "let v: Vec<u32> = (1..=5).map(|x| x * 2).collect();" },
  { id: "c-main", lang: "C", code: "int main(void) { printf(\"%d\\n\", 42); return 0; }" },
  { id: "sh-find", lang: "Bash", code: "grep -rn 'TODO' src | sort | uniq -c | head -n 5" },
];

/** Стеля швидкості: відсікає вставку з буфера й скрипти */
export const MAX_WPM = 250;
export interface Score { chars: number; correct: number; errors: number; wpm: number; acc: number }

/** Слово = 5 символів (стандарт для швидкості друку). Помилкою вважається кожен символ, що не збігається на своїй позиції */
export function score(target: string, typed: string, ms: number): Score {
  const n = Math.min(target.length, typed.length);
  let correct = 0;
  for (let i = 0; i < n; i++) if (typed[i] === target[i]) correct++;
  const errors = typed.length - correct;
  const min = Math.max(ms, 1) / 60000;
  return { chars: typed.length, correct, errors, wpm: Math.min(MAX_WPM, Math.round(correct / 5 / min)), acc: typed.length ? Math.round((correct / typed.length) * 100) : 100 };
}

export const isDone = (target: string, typed: string): boolean => typed.length >= target.length;

export const GRADES: readonly { from: number; t: string; e: string }[] = [
  { from: 0, t: "Розігрів", e: "🐢" }, { from: 20, t: "Стажист", e: "🚶" }, { from: 35, t: "Розробник", e: "⌨️" },
  { from: 50, t: "Швидкий", e: "⚡" }, { from: 70, t: "Хакер", e: "🕶️" }, { from: 90, t: "Легенда клавіатури", e: "🚀" },
];
/** Точність нижче 90% знижує звання на сходинку: швидкість без точності в коді не цінується */
export function grade(wpm: number, acc: number): { t: string; e: string } {
  let i = 0;
  for (let k = 0; k < GRADES.length; k++) if (wpm >= GRADES[k].from) i = k;
  if (acc < 90 && i > 0) i--;
  return GRADES[i];
}

/** Фрагмент дня: однаковий для всіх, змінюється щодня */
export const snippetOfDay = (now: Date): Snippet => SNIPPETS[Math.floor(now.getTime() / 86400000) % SNIPPETS.length];
/** Інший фрагмент, ніж поточний (для кнопки «ще раз») */
export const nextSnippet = (cur: string): Snippet => { const i = SNIPPETS.findIndex((s) => s.id === cur); return SNIPPETS[(i + 1) % SNIPPETS.length]; };
