/* Iteris Code — уроки. Кожен урок: t (назва), p (абзаци), code (блоки коду), note (важливе), tasks (завдання) */
import { C_LESSONS } from "./c/index.js";
import { GIT_LESSONS } from "./git/index.js";
import { GO_LESSONS } from "./go/index.js";
import { HTML_LESSONS } from "./html/index.js";
import { PYTHON_LESSONS } from "./python/index.js";
import { CPP_LESSONS } from "./cpp/index.js";
import { CSS_LESSONS } from "./css/index.js";
import { SQL_LESSONS } from "./sql/index.js";
import { JAVA_LESSONS } from "./java/index.js";
import { JS_LESSONS } from "./js/index.js";
import { PHP_LESSONS } from "./php/index.js";
import { TS_LESSONS } from "./ts/index.js";
import { BASH_LESSONS } from "./bash/index.js";
const LESSONS = {
pascal: [
{ t: "Структура програми на Pascal",
  p: ["Програма на Pascal має чітку структуру: заголовок, розділ опису змінних і головний блок між <code>begin</code> та <code>end.</code>.", "Для виведення тексту є процедури <code>write</code> (без переходу на новий рядок) і <code>writeln</code> (з переходом)."],
  code: ["program Hello;\nbegin\n  writeln('Привіт, світе!');\n  write('2 + 3 = ');\n  writeln(2 + 3);\nend."],
  note: "Після останнього <code>end</code> стоїть крапка, а не крапка з комою.",
  tasks: ["Виведіть назву своєї школи у три рядки.", "Виведіть результат виразу 10 div 3 та 10 mod 3."] },
{ t: "Змінні та ввід-вивід",
  p: ["Змінні в Pascal описують у розділі <code>var</code> до початку програми. Основні типи: <code>integer</code>, <code>real</code>, <code>string</code>, <code>boolean</code>.", "Присвоювання записують як <code>:=</code>, а вводять дані процедурою <code>readln</code>."],
  code: ["var\n  a, b: integer;\n  s: real;\nbegin\n  write('Введіть два числа: ');\n  readln(a, b);\n  s := (a + b) / 2;\n  writeln('Середнє: ', s:0:2);\nend."],
  note: "Запис <code>s:0:2</code> задає формат: два знаки після коми.",
  tasks: ["Обчисліть периметр і площу прямокутника за двома сторонами.", "Поміняйте місцями значення двох змінних через третю."] },
{ t: "Умовний оператор і цикл for",
  p: ["Умовний оператор має вигляд <code>if ... then ... else</code>. Перед <code>else</code> крапка з комою не ставиться.", "Цикл <code>for i := 1 to n do</code> повторює дію відому кількість разів. Якщо дій кілька, їх беруть у <code>begin ... end</code>."],
  code: ["var\n  n, i, sum: integer;\nbegin\n  readln(n);\n  if n > 0 then\n    writeln('Додатне')\n  else\n    writeln('Не додатне');\n  sum := 0;\n  for i := 1 to n do\n    sum := sum + i;\n  writeln('Сума 1..n = ', sum);\nend."],
  note: "Для спадного циклу використовують <code>downto</code> замість <code>to</code>.",
  tasks: ["Виведіть квадрати чисел від 1 до 10.", "Визначте більше з двох введених чисел."] }
],
};

LESSONS.c = C_LESSONS;   // курс C: 110 уроків (80 базових + 30 просунутих), content/c/
LESSONS.git = GIT_LESSONS;   // курс Git: 67 уроків (50 базових + 17 просунутих), content/git/
LESSONS.go = GO_LESSONS;   // курс Go: 110 уроків (80 базових + 30 просунутих), content/go/
LESSONS.html = HTML_LESSONS;   // курс HTML: 30 уроків (23 базових + 7 просунутих), content/html/
LESSONS.python = PYTHON_LESSONS;   // курс Python: 110 уроків (80 базових + 30 просунутих), content/python/
LESSONS.cpp = CPP_LESSONS;   // курс C++: 110 уроків (80 базових + 30 просунутих), content/cpp/
LESSONS.css = CSS_LESSONS;   // курс CSS: 40 уроків (35 базових + 5 просунутих), content/css/
LESSONS.java = JAVA_LESSONS;   // курс Java: 110 уроків (80 базових + 30 просунутих), content/java/
LESSONS.js = JS_LESSONS;   // курс JavaScript: 110 уроків (80 базових + 30 просунутих), content/js/
LESSONS.php = PHP_LESSONS;   // курс PHP: 110 уроків (80 базових + 30 просунутих), content/php/
LESSONS.sql = SQL_LESSONS;   // курс SQL: 35 уроків у 10 главах (30 базових + 5 просунутих), content/sql/
LESSONS.bash = BASH_LESSONS;   // курс Bash: 110 уроків (80 базових + 30 просунутих), content/bash/
LESSONS.ts = TS_LESSONS;   // курс TypeScript: 110 уроків (80 базових + 30 просунутих), content/ts/
const CHAPTERS = {
  pascal: [["Основи", 0], ["Керування програмою", 2]],
};
Object.keys(CHAPTERS).forEach(k => CHAPTERS[k].forEach(([name, from], i, a) => {
  const to = i + 1 < a.length ? a[i + 1][1] : LESSONS[k].length;
  for (let j = from; j < to; j++) LESSONS[k][j].ch = name;
}));

/* ===== PASCAL ===== */
(function () {
  const key = "pascal";
  const N = {"setup": {"t": "Встановлення Free Pascal та Lazarus", "p": ["Pascal — навчальна мова з чіткою структурою, зручна для перших алгоритмів. Для роботи встановіть Free Pascal (<code>fpc</code>) або середовище Lazarus із freepascal.org. Є також онлайн-компілятори, які не потребують встановлення.", "Збирається програма командою <code>fpc</code>. Збережіть код у файл із розширенням <code>.pas</code>, скомпілюйте й запустіть результат."], "code": ["fpc -iV                      // версія компілятора\n\n// hello.pas\nprogram Hello;\nbegin\n  writeln('Привіт, Pascal!');\nend.\n\nfpc hello.pas\n./hello                      // на Windows: hello.exe"], "note": "Назва файлу має бути без пробілів і кирилиці. Якщо кирилиця в консолі Windows відображається некоректно, змініть кодування командою <code>chcp 1251</code>.", "easy": "Pascal — це мова-тренажер: вона не дозволяє розслабитись і вчить писати програми чітко та по порядку.", "work": "На роботі Pascal зустрічається рідко (здебільшого в старих системах і Delphi-проєктах). Але алгоритмічне мислення, яке ви тут тренуєте, переноситься на Python, C++ чи Java майже без змін.", "tasks": ["Встановіть Free Pascal і запустіть першу програму.", "Спробуйте онлайн-компілятор і виведіть своє ім'я."]}, "loops": {"t": "Цикли while та repeat", "p": ["Цикл <code>while умова do</code> виконується, поки умова істинна; умову перевіряють <b>перед</b> кожним проходом. Цикл <code>repeat ... until умова</code> виконується, поки умова хибна, а перевіряють її <b>після</b> проходу, тому тіло виконається щонайменше один раз.", "Складні умови комбінують операторами <code>and</code>, <code>or</code>, <code>not</code>, а кожну частину беруть у дужки. Для кількох дій у тілі потрібен блок <code>begin ... end</code>."], "code": ["var\n  n, sum: integer;\nbegin\n  // while: сума чисел, поки не введено 0\n  sum := 0;\n  readln(n);\n  while n <> 0 do\n  begin\n    sum := sum + n;\n    readln(n);\n  end;\n  writeln('Сума: ', sum);\n\n  // repeat: запит, поки не введено додатне число\n  repeat\n    write('Введіть додатне число: ');\n    readln(n);\n  until n > 0;\n  writeln('Дякую, ', n);\nend."], "note": "У умовах Pascal порівняння з логічними операторами обов'язково беруть у дужки: <code>(a &gt; 0) and (b &gt; 0)</code>.", "easy": "while перевіряє «чи можна заходити?» біля дверей, а repeat спершу заходить і лише потім питає «чи залишатись?».", "work": "Вибір між циклами з перевіркою до і після — класична тема алгоритмів. Розуміючи різницю тут, ви легко перенесете її в <code>while</code> і <code>do-while</code> інших мов.", "tasks": ["Знайдіть кількість цифр числа за допомогою while.", "Напишіть гру «вгадай число» з repeat."]}, "arrays": {"t": "Масиви", "p": ["Масив зберігає кілька значень одного типу під одним іменем. Його оголошують із діапазоном індексів: <code>a: array[1..10] of integer</code>. На відміну від багатьох мов, діапазон в Pascal задає сам програміст, і нумерація може починатись з будь-якого числа.", "Для обробки масивів використовують цикл <code>for</code>. Типові задачі: сума, пошук максимуму, пошук елемента, сортування. Двовимірний масив — це таблиця: <code>array[1..3, 1..3] of integer</code>."], "code": ["var\n  a: array[1..5] of integer;\n  i, max, sum: integer;\n  m: array[1..3, 1..3] of integer;\n  j: integer;\nbegin\n  for i := 1 to 5 do\n  begin\n    write('a[', i, '] = ');\n    readln(a[i]);\n  end;\n\n  max := a[1];\n  sum := 0;\n  for i := 1 to 5 do\n  begin\n    sum := sum + a[i];\n    if a[i] > max then max := a[i];\n  end;\n  writeln('Сума: ', sum, ', максимум: ', max);\n\n  for i := 1 to 3 do\n    for j := 1 to 3 do\n      m[i, j] := i * j;\n  writeln('m[2,3] = ', m[2, 3]);\nend."], "note": "Вихід за межі масиву (наприклад, <code>a[6]</code> для <code>array[1..5]</code>) призводить до помилки. Ввімкніть перевірку діапазонів: <code>{$R+}</code>.", "easy": "Масив — ряд нумерованих комірок. Алгоритм перебору (for) обходить усі комірки одну за одною.", "work": "Задачі на масиви — основа початкових співбесід: сума, максимум, пошук, розворот, сортування. Навичка, що тренується в Pascal, повністю переноситься в будь-яку мову.", "tasks": ["Знайдіть мінімальний елемент масиву та його номер.", "Відсортуйте масив методом «бульбашки»."]}, "procs": {"t": "Процедури та функції", "p": ["Підпрограми розбивають велику програму на частини. <b>Процедура</b> виконує дії й нічого не повертає, <b>функція</b> повертає значення (результат присвоюють змінній із назвою функції або <code>Result</code>). Параметри за замовчуванням передаються за значенням; ключове слово <code>var</code> перед параметром передає його за посиланням, і підпрограма може змінити оригінал.", "Підпрограми оголошують у розділі до головного блока <code>begin ... end.</code>. Змінні всередині підпрограми локальні й існують лише в ній."], "code": ["function Max(a, b: integer): integer;\nbegin\n  if a > b then Result := a\n  else Result := b;\nend;\n\nfunction IsEven(n: integer): boolean;\nbegin\n  Result := n mod 2 = 0;\nend;\n\nprocedure Swap(var a, b: integer);\nvar\n  t: integer;\nbegin\n  t := a;\n  a := b;\n  b := t;\nend;\n\nprocedure Greet(name: string);\nbegin\n  writeln('Привіт, ', name, '!');\nend;\n\nvar\n  x, y: integer;\nbegin\n  x := 3; y := 8;\n  writeln(Max(x, y), ' ', IsEven(x));\n  Swap(x, y);\n  writeln(x, ' ', y);          // 8 3\n  Greet('Олена');\nend."], "note": "Параметр без <code>var</code> — це копія значення: зміни всередині підпрограми не вплинуть на оригінал.", "easy": "Процедура — це «зроби щось», функція — «порахуй і поверни результат». var-параметр — це дати підпрограмі сам оригінал, а не копію.", "work": "Розбиття програми на малі підпрограми — головне правило охайного коду в будь-якій мові. На роботі довгі шматки «лапшою» просять розбити.", "tasks": ["Напишіть функцію, що перевіряє, чи число просте.", "Створіть процедуру, що виводить масив у зворотному порядку."]}, "strings": {"t": "Рядки та записи", "p": ["Тип <code>string</code> зберігає текст. Корисні функції: <code>Length</code>, <code>Copy</code> (частина рядка), <code>Pos</code> (пошук підрядка), <code>UpperCase</code>, <code>Delete</code>, <code>Insert</code>, а окремий символ доступний за індексом <code>s[1]</code>. Склеюють рядки знаком <code>+</code>.", "Запис (<code>record</code>) об'єднує кілька полів різних типів в один тип. Це «картка» з полями, як у анкеті. Масив записів — проста «таблиця даних»."], "code": ["type\n  TStudent = record\n    Name: string;\n    Age: integer;\n    Grade: real;\n  end;\n\nvar\n  s, word: string;\n  i, count: integer;\n  st: TStudent;\n  group: array[1..3] of TStudent;\nbegin\n  s := 'Привіт, Pascal!';\n  writeln(Length(s), ' ', Copy(s, 1, 6), ' ', Pos('Pascal', s));\n  writeln(UpperCase('hello'));\n\n  count := 0;\n  for i := 1 to Length(s) do\n    if s[i] = 'a' then count := count + 1;\n  writeln('Літер a: ', count);\n\n  st.Name := 'Олена';\n  st.Age := 16;\n  st.Grade := 11.5;\n  writeln(st.Name, ' ', st.Age, ' ', st.Grade:0:1);\n\n  for i := 1 to 3 do\n  begin\n    group[i].Name := 'Учень ' + IntToStr(i);\n    group[i].Grade := 8 + i;\n  end;\n  writeln(group[2].Name, ' ', group[2].Grade:0:0);\nend."], "note": "Для <code>IntToStr</code> підключіть модуль <code>SysUtils</code>: <code>uses SysUtils;</code> на початку програми.", "easy": "Запис — це анкета з полями різних типів, а масив записів — стос таких анкет.", "work": "Описувати об'єкт реального світу структурою з полями (користувач, товар, замовлення) — основа будь-якого програмування. У інших мовах це структури, класи чи словники.", "tasks": ["Опишіть запис «Книга» і виведіть масив із трьох книг.", "Порахуйте кількість слів у рядку."]}};
  const easyOld = {"Структура програми на Pascal": "Програма на Pascal має суворий порядок: заголовок, оголошення, потім блок команд між begin та end.", "Змінні та ввід-вивід": "Змінні в Pascal оголошуються заздалегідь, у розділі var. Це як перелік інструментів перед роботою.", "Умовний оператор і цикл for": "if вибирає шлях, а for повторює дію задану кількість разів."};
  const workOld = {"Структура програми на Pascal": "Порядок «оголошення, потім код» привчає думати наперед. У більшості сучасних мов така структура неявна, але звичка залишається.", "Змінні та ввід-вивід": "Явні типи й оголошення — гарна школа точності. Далі в Python чи JavaScript ви оціните, що вже розумієте, що відбувається з даними.", "Умовний оператор і цикл for": "Умови й цикли — універсальні будівельні блоки. Те, що ви тут вивчаєте, переноситься в будь-яку мову майже без змін."};
  const byTitle = {};
  LESSONS[key].forEach(l => { byTitle[l.t] = l; l.easy = easyOld[l.t]; l.work = workOld[l.t]; });
  const T = t => { if (!byTitle[t]) throw new Error("Немає уроку: " + t); return byTitle[t]; };
  LESSONS[key] = [N.setup, T("Структура програми на Pascal"), T("Змінні та ввід-вивід"), T("Умовний оператор і цикл for"), N.loops, N.arrays, N.procs, N.strings];
  CHAPTERS[key] = [["Початок", 0], ["Основи", 2], ["Дані та підпрограми", 5]];
  CHAPTERS[key].forEach(([name, from], i, a) => {
    const to = i + 1 < a.length ? a[i + 1][1] : LESSONS[key].length;
    for (let j = from; j < to; j++) LESSONS[key][j].ch = name;
  });
})();

export { LESSONS, CHAPTERS };
