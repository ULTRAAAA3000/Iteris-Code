// «Regex-квест»: рівні, де потрібно написати регулярний вираз, що підходить одним рядкам і не підходить іншим.
// Чиста логіка: перевірка виразу на рівні, захист від катастрофічного відкату, еталонні відповіді для тестів.
export interface Level { id: string; uk: string; en: string; goalUk: string; goalEn: string; match: readonly string[]; avoid: readonly string[]; flags: string; hintUk: string; hintEn: string; sol: string }
const L = (id: string, uk: string, en: string, goalUk: string, goalEn: string, match: string[], avoid: string[], hintUk: string, hintEn: string, sol: string, flags = ""): Level => ({ id, uk, en, goalUk, goalEn, match, avoid, flags, hintUk, hintEn, sol });

export const LEVELS: readonly Level[] = [
  L("literal", "Пошук слова", "Finding a word", "Виберіть рядки, що містять слово cat.", "Select the lines that contain the word cat.", ["cat", "concatenate", "the cat sat"], ["dog", "ca t", "cut"], "Просто напишіть слово як є: літери збігаються самі з собою.", "Just write the word as it is: letters match themselves.", "cat"),
  L("start", "Початок рядка", "Start of a line", "Виберіть рядки, що ПОЧИНАЮТЬСЯ з Hi.", "Select the lines that START with Hi.", ["Hi", "Hi there", "Hi!"], ["Oh Hi", "hi there", "Say Hi"], "Символ ^ означає «початок рядка».", "The ^ symbol means “start of the line”.", "^Hi"),
  L("end", "Кінець рядка", "End of a line", "Виберіть назви файлів, що закінчуються на .js (але не .json).", "Select file names that end with .js (but not .json).", ["app.js", "main.js", "a.b.js"], ["app.json", "js", "x.js.map"], "Символ $ означає «кінець рядка», а крапку треба екранувати: \\.", "The $ symbol means “end of the line”, and the dot must be escaped: \\.", "\\.js$"),
  L("digit", "Цифри", "Digits", "Виберіть рядки, що містять хоча б одну цифру.", "Select the lines that contain at least one digit.", ["room 7", "a1b", "2024"], ["room", "abc", "one two"], "Клас \\d збігається з будь-якою цифрою.", "The \\d class matches any digit.", "\\d"),
  L("hex", "Колір #RRGGBB", "Hex colour", "Виберіть коректні HEX-кольори: # і рівно 6 шістнадцяткових символів.", "Select valid hex colours: # and exactly 6 hexadecimal characters.", ["#FFAA00", "#00ff7f", "#1a2B3c"], ["#FFAA0", "#GGGGGG", "FFAA00", "#1234567"], "Клас [0-9a-fA-F] і квантифікатор {6}; не забудьте ^ і $.", "The class [0-9a-fA-F] and the quantifier {6}; do not forget ^ and $.", "^#[0-9a-fA-F]{6}$"),
  L("optional", "Необов'язкова буква", "Optional letter", "Виберіть слова color і colour, але не colr чи colouur.", "Select color and colour, but not colr or colouur.", ["color", "colour", "I like colour"], ["colr", "colouur", "colur"], "Символ ? робить попередній символ необов'язковим: ou? або u?.", "The ? symbol makes the previous character optional: u?.", "colou?r"),
  L("alt", "Варіанти", "Alternatives", "Виберіть слово gray або grey як ціле слово.", "Select the word gray or grey as a whole word.", ["gray", "grey", "a gray sky"], ["graay", "grayish", "gry"], "Клас [ae] або вибір (a|e), а межі слова задає \\b.", "A class [ae] or a choice (a|e), and \\b marks word boundaries.", "\\bgr[ae]y\\b"),
  L("phone", "Телефон", "Phone number", "Виберіть українські номери: +380 і ще 9 цифр, і більше нічого.", "Select Ukrainian numbers: +380 and 9 more digits, nothing else.", ["+380501234567", "+380991112233", "+380440000000"], ["380501234567", "+38050123456", "+3805012345678", "+380 50 123 45 67"], "Плюс треба екранувати: \\+. Скільки цифр: \\d{9}.", "The plus must be escaped: \\+. How many digits: \\d{9}.", "^\\+380\\d{9}$"),
  L("time", "Час HH:MM", "Time HH:MM", "Виберіть коректний час 00:00 - 23:59.", "Select valid time from 00:00 to 23:59.", ["00:00", "09:45", "19:30", "23:59"], ["24:00", "12:60", "9:45", "12-30"], "Години: [01]\\d або 2[0-3]; хвилини: [0-5]\\d.", "Hours: [01]\\d or 2[0-3]; minutes: [0-5]\\d.", "^([01]\\d|2[0-3]):[0-5]\\d$"),
  L("case", "Регістр", "Letter case", "Виберіть javascript у будь-якому регістрі, але не java.", "Select javascript in any letter case, but not java.", ["javascript", "JavaScript", "I love JAVASCRIPT"], ["Java", "script", "java script"], "Скористайтеся прапорцем i (вже ввімкнений): регістр ігнорується.", "Use the i flag (already on): letter case is ignored.", "javascript", "i"),
  L("email", "Проста пошта", "Simple email", "Виберіть адреси на кшталт name@site.com.", "Select addresses like name@site.com.", ["ann@mail.com", "a.b+c@site.org", "x_1@my-site.io"], ["@mail.com", "ann@mail", "ann@@mail.com", "ann@mail.c"], "Ім'я: [\\w.+-]+, потім @, домен [\\w-]+, крапка й мінімум 2 літери.", "Name: [\\w.+-]+, then @, domain [\\w-]+, a dot and at least 2 letters.", "^[\\w.+-]+@[\\w-]+\\.[a-z]{2,}$"),
  L("backref", "Повтор літери", "Repeated letter", "Виберіть слова, де є дві однакові літери підряд.", "Select words that have two identical letters in a row.", ["book", "apple", "success", "ccc"], ["cat", "abc", "regex", "none"], "Група (\\w) запам'ятовує літеру, а \\1 повторює її.", "The group (\\w) remembers a letter and \\1 repeats it.", "(\\w)\\1"),
  L("lookahead", "Пароль", "Password", "Виберіть паролі: щонайменше 8 символів і хоча б одна цифра.", "Select passwords: at least 8 characters and at least one digit.", ["abcdefg1", "12345678", "hello2world"], ["abcdefgh", "abc1", "short", "1234567"], "Перевірка наперед: (?=.*\\d) каже «десь є цифра», а .{8,} задає довжину.", "A lookahead: (?=.*\\d) says “there is a digit somewhere”, and .{8,} sets the length.", "^(?=.*\\d).{8,}$"),
  L("tag", "Тег без атрибутів", "Tag without attributes", "Виберіть прості HTML-теги: <b>, <p>, <h1>, без атрибутів і без слеша.", "Select plain HTML tags: <b>, <p>, <h1>, with no attributes and no slash.", ["<b>", "<p>", "<h1>", "<span>"], ["<a href=x>", "</b>", "<br/>", "<>"], "Літери й цифри між < і >: [a-z][a-z0-9]*.", "Letters and digits between < and >: [a-z][a-z0-9]*.", "^<[a-z][a-z0-9]*>$"),
  L("ip", "IPv4-адреса", "IPv4 address", "Виберіть IPv4: чотири числа 0-255 через крапку.", "Select IPv4: four numbers 0-255 separated by dots.", ["127.0.0.1", "192.168.1.255", "8.8.8.8", "0.0.0.0"], ["256.1.1.1", "1.2.3", "1.2.3.4.5", "a.b.c.d"], "Одне число: 25[0-5]|2[0-4]\\d|1?\\d?\\d. Його треба повторити з крапками.", "One number: 25[0-5]|2[0-4]\\d|1?\\d?\\d. Repeat it with dots.", "^((25[0-5]|2[0-4]\\d|1?\\d?\\d)\\.){3}(25[0-5]|2[0-4]\\d|1?\\d?\\d)$"),
];

export const MAX_LEN = 120;
/** Груба перевірка на «катастрофічний відкат»: вкладені квантифікатори на кшталт (a+)+ чи (.*)* та довгі шаблони */
export function unsafe(p: string): string | null {
  if (p.length > MAX_LEN) return "long";
  if (/\((?:[^()\\]|\\.)*[+*](?:[^()\\]|\\.)*\)\s*[+*{]/.test(p)) return "nested";
  return null;
}

export interface Row { text: string; want: boolean; got: boolean | null; pass: boolean }
export interface Result { error: string | null; rows: Row[]; solved: boolean }
export function evaluate(lv: Level, pattern: string): Result {
  const all = [...lv.match.map((t) => ({ t, want: true })), ...lv.avoid.map((t) => ({ t, want: false }))];
  const none = (error: string | null): Result => ({ error, rows: all.map((x) => ({ text: x.t, want: x.want, got: null, pass: false })), solved: false });
  if (!pattern) return none(null);
  const u = unsafe(pattern);
  if (u) return none(u);
  let re: RegExp;
  try { re = new RegExp(pattern, lv.flags); } catch (e) { return none("syntax:" + (e instanceof Error ? e.message : "")); }
  const rows = all.map((x) => { const got = re.test(x.t); return { text: x.t, want: x.want, got, pass: got === x.want }; });
  return { error: null, rows, solved: rows.every((r) => r.pass) };
}
export const stars = (usedHint: boolean, usedSolution: boolean): number => (usedSolution ? 1 : usedHint ? 2 : 3);
