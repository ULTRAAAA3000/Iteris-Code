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
LESSONS.ts = TS_LESSONS;   // курс TypeScript: 110 уроків (80 базових + 30 просунутих), content/ts/
const CHAPTERS = {
  pascal: [["Основи", 0], ["Керування програмою", 2]],
};
Object.keys(CHAPTERS).forEach(k => CHAPTERS[k].forEach(([name, from], i, a) => {
  const to = i + 1 < a.length ? a[i + 1][1] : LESSONS[k].length;
  for (let j = from; j < to; j++) LESSONS[k][j].ch = name;
}));

/* ===== Bash ===== */
LESSONS.bash = [
{ t: "Командний рядок: файли та папки",
  p: ["Командний рядок (термінал) — основний інструмент розробника. У ньому швидко переміщуються по папках, створюють і копіюють файли. На Linux і macOS це Bash, а на Windows його можна отримати через WSL або Git Bash.", "Найважливіші команди: <code>pwd</code> показує поточну папку, <code>ls</code> — вміст, <code>cd</code> переходить, <code>mkdir</code> створює папку."],
  code: [String.raw`pwd
ls -la
mkdir project
cd project
touch index.html style.css
cp index.html backup.html
mv backup.html old.html
rm old.html
cd ..`],
  note: "Команда <code>rm</code> видаляє назавжди, без кошика. Перш ніж запускати її, перевірте шлях двічі.",
  tasks: ["Створіть структуру папок site/css і site/js та по файлу в кожній.", "Скопіюйте папку разом з вмістом командою <code>cp -r</code>."] },
{ t: "Перегляд тексту, пошук і конвеєри",
  p: ["Вміст файлу показує <code>cat</code>, початок — <code>head</code>, кінець — <code>tail</code>. Пошук по тексту виконує <code>grep</code>.", "Символ <code>|</code> передає вивід однієї команди на вхід іншої, а <code>&gt;</code> записує результат у файл. З таких простих деталей збирають потужні команди."],
  code: [String.raw`cat notes.txt
head -n 5 notes.txt
tail -n 5 notes.txt

grep "error" server.log
grep -i -n "warning" server.log

ls | wc -l
cat server.log | grep "error" | wc -l
ls -la > files.txt`],
  note: "Прапорець <code>-i</code> у grep ігнорує регістр, а <code>-n</code> показує номери рядків.",
  tasks: ["Порахуйте кількість рядків із словом «error» у лог-файлі.", "Збережіть список файлів поточної папки у файл files.txt."] },
{ t: "Права доступу та перші скрипти",
  p: ["Кожен файл має права на читання, запис і виконання для власника, групи та інших. Змінити їх можна командою <code>chmod</code>.", "Скрипт — це файл із командами, який запускається одним викликом. Перший рядок <code>#!/bin/bash</code> каже системі, чим його виконувати."],
  code: [String.raw`#!/bin/bash
# файл backup.sh
name="project"
echo "Копіюю $name..."

for f in *.txt; do
    cp "$f" "backup_$f"
    echo "Скопійовано $f"
done

# запуск:
# chmod +x backup.sh
# ./backup.sh`],
  note: "Змінну у Bash створюють без пробілів навколо знака <code>=</code>: <code>name=\"x\"</code> працює, а <code>name = \"x\"</code> — ні.",
  tasks: ["Напишіть скрипт, що створює папку з поточною датою (<code>date +%F</code>).", "Додайте скрипту права на виконання й запустіть його."] }
];
Object.assign(CHAPTERS, {
  bash: [["Файли й папки", 0], ["Текст і скрипти", 1]]
});
["bash"].forEach(k => CHAPTERS[k].forEach(([name, from], i, a) => {
  const to = i + 1 < a.length ? a[i + 1][1] : LESSONS[k].length;
  for (let j = from; j < to; j++) LESSONS[k][j].ch = name;
}));

/* ===== BASH ===== */
(function () {
  const key = "bash";
  const N = {"find": {"t": "Пошук файлів і обробка тексту", "p": ["Команда <code>find</code> шукає файли за назвою, типом, розміром чи датою зміни. Для обробки тексту є невеликі утиліти, які поєднують конвеєром: <code>sort</code> сортує, <code>uniq</code> прибирає сусідні дублікати, <code>cut</code> вирізає стовпчики, <code>wc</code> рахує, <code>sed</code> замінює текст, <code>awk</code> обробляє таблиці.", "Із них складаються потужні однорядкові команди: наприклад, порахувати, скільки разів зустрівся кожен IP-адрес у лозі, одним рядком із кількох утиліт."], "code": ["find . -name \"*.log\"\nfind . -type f -size +10M\nfind . -name \"*.tmp\" -mtime +7 -delete\n\nsort names.txt | uniq -c | sort -rn | head -5\ncut -d',' -f2 students.csv\nsed 's/Python/Go/g' notes.txt\nawk -F',' '{ sum += $2 } END { print sum / NR }' students.csv\n\n# топ-5 адрес у лозі\ncut -d' ' -f1 access.log | sort | uniq -c | sort -rn | head -5"], "note": "Перед командою <code>find ... -delete</code> спершу запустіть її без <code>-delete</code>, щоб побачити, що саме буде видалено.", "easy": "Кожна утиліта — це простий інструмент: сортувальник, лічильник, ножиці. Конвеєр з'єднує їх у лінію, де кожна робить свій крок.", "work": "Розбір логів, швидка перевірка вмісту CSV, масова заміна в файлах — щоденні справи для адміністраторів і бекенд-розробників. Однорядкова команда часто економить години ручної роботи.", "tasks": ["Знайдіть усі файли .txt у папці та підпапках.", "Порахуйте, скільки унікальних значень у певному стовпчику CSV."]}, "env": {"t": "Змінні середовища та PATH", "p": ["Змінні середовища — це пари імен і значень, доступні всім програмам, що запускаються в терміналі. Їх виводить <code>printenv</code>, а значення читається через <code>$ІМ'Я</code>. Змінну для поточної сесії створюють командою <code>export</code>.", "Змінна <code>PATH</code> містить список папок, де система шукає виконувані файли. Тому команди <code>git</code> чи <code>python</code> запускаються з будь-якого місця. Постійні налаштування записують у файл <code>~/.bashrc</code>."], "code": ["echo $HOME\necho $PATH\nprintenv | head\n\nexport API_KEY=\"secret123\"\necho $API_KEY\n\nwhich python\nexport PATH=\"$PATH:$HOME/tools\"\n\n# постійно: додати у ~/.bashrc і перезавантажити\necho 'export EDITOR=nano' >> ~/.bashrc\nsource ~/.bashrc"], "note": "Секрети (ключі API, паролі) тримають у змінних середовища чи файлі <code>.env</code>, а не в коді, і не публікують у Git.", "easy": "PATH — це список полиць, на яких система шукає інструмент, коли ви вимовляєте його назву. Змінні середовища — записки, доступні всім програмам.", "work": "У будь-якому проєкті конфігурація (адреса бази, ключі) передається через змінні середовища. Помилка «command not found» зазвичай означає, що програми немає в PATH.", "tasks": ["Створіть змінну й виведіть її значення.", "Додайте свою папку зі скриптами до PATH."]}, "logic": {"t": "Умови, цикли та функції в скриптах", "p": ["Скрипти Bash підтримують гілки <code>if</code>, цикли <code>for</code> та <code>while</code>, а також функції. Умови пишуть у подвійних квадратних дужках: <code>[[ -f file ]]</code> (файл існує), <code>[[ $a -gt 5 ]]</code> (більше), <code>[[ $s == \"ok\" ]]</code> (рядки рівні).", "Скрипт отримує аргументи через <code>$1</code>, <code>$2</code>, а код завершення останньої команди зберігає <code>$?</code>: нуль означає успіх. Змінні в лапки беруть завжди: <code>\"$name\"</code>."], "code": ["#!/bin/bash\nset -e                       # зупинитись при першій помилці\n\ngreet() {\n  echo \"Привіт, $1!\"\n}\n\nif [[ $# -lt 1 ]]; then\n  echo \"Використання: $0 <ім'я>\"\n  exit 1\nfi\ngreet \"$1\"\n\nfor file in *.txt; do\n  if [[ -s \"$file\" ]]; then\n    echo \"$file не порожній\"\n  fi\ndone\n\ncount=1\nwhile [[ $count -le 3 ]]; do\n  echo \"Крок $count\"\n  ((count++))\ndone"], "note": "Забули лапки навколо змінної з пробілом у значенні — і Bash розіб'є її на кілька слів. Завжди пишіть <code>\"$var\"</code>.", "easy": "Скрипт — це рецепт для терміналу: ті самі команди, що ви вводили руками, зібрані в файл із розвилками й повторами.", "work": "Автоматизація — серце роботи DevOps: бекапи, розгортання, перевірка сервера. Початківцю дають змінити або розширити існуючий скрипт, тож треба вміти його прочитати.", "tasks": ["Напишіть скрипт, що приймає ім'я файлу й повідомляє, чи він існує.", "Створіть функцію, що виводить поточну дату й повідомлення."]}, "proc": {"t": "Процеси, сигнали та cron", "p": ["Кожна запущена програма — це процес. Список процесів показує <code>ps aux</code> та інтерактивний <code>top</code>. Команду можна запустити у фоні знаком <code>&amp;</code>, а зупинити за ідентифікатором командою <code>kill</code>. Сигнал <code>SIGTERM</code> просить завершитись, а <code>kill -9</code> примусово убиває процес.", "Для запуску за розкладом використовують <code>cron</code>. Розклад задають п'ятьма полями: хвилина, година, день місяця, місяць, день тижня."], "code": ["ps aux | grep python\ntop\nsleep 300 &                 # у фоні\njobs\nkill 12345                  # м'яко\nkill -9 12345               # примусово\n\n# crontab -e: щодня о 03:00 запускати резервну копію\n0 3 * * * /home/user/backup.sh >> /home/user/backup.log 2>&1\n# кожні 15 хвилин\n*/15 * * * * /home/user/check.sh"], "note": "Спершу використовуйте звичайний <code>kill</code> і лише якщо процес не реагує — <code>kill -9</code>: примусове завершення не дає програмі зберегти дані.", "easy": "Процес — це запущена програма, як працівник на заводі. kill — наказ йому піти, а cron — будильник, що запускає потрібну роботу за розкладом.", "work": "Зависла програма, зайнятий порт, завдання за розкладом на сервері — типові задачі. Умієте знайти процес і зупинити його — ви вже вирішили половину інцидентів.", "tasks": ["Запустіть команду у фоні й завершіть її через kill.", "Складіть запис cron для запуску скрипта щопонеділка о 9:00."]}, "net": {"t": "Мережа та SSH", "p": ["Для роботи з мережею в терміналі є <code>curl</code> (виконує запити й показує відповідь), <code>wget</code> (завантажує файли), <code>ping</code> (перевіряє доступність). Служба <code>ssh</code> дозволяє безпечно під'єднатися до віддаленого сервера й працювати в його терміналі.", "Копіювати файли на сервер і з нього можна через <code>scp</code>, а для постійного доступу без пароля використовують пару SSH-ключів."], "code": ["curl https://api.github.com/users/octocat\ncurl -s https://api.github.com/users/octocat | head -5\ncurl -X POST -H \"Content-Type: application/json\" \\\n     -d '{\"title\":\"Привіт\"}' https://jsonplaceholder.typicode.com/posts\nwget https://example.com/file.zip\nping -c 3 google.com\n\nssh user@192.168.1.10\nscp report.pdf user@192.168.1.10:/home/user/\nscp user@192.168.1.10:/var/log/app.log ."], "note": "Права на файл приватного ключа мають бути суворими: <code>chmod 600 ~/.ssh/id_ed25519</code>, інакше SSH відмовиться ним користуватись.", "easy": "curl — це браузер без вікна: він просить сторінку чи дані в сервера й виводить відповідь у термінал. ssh — захищений тунель до чужого комп'ютера.", "work": "Розробники роблять тестові запити до API через curl, підключаються по SSH до серверів і завантажують логи. Ці команди ви побачите в кожній інструкції з розгортання.", "tasks": ["Отримайте через curl дані з будь-якого відкритого API.", "Завантажте файл за допомогою wget і перевірте його."]}};
  const easyOld = {"Командний рядок: файли та папки": "Термінал — це текстове керування комп'ютером: замість мишки ви пишете команди, і система виконує їх.", "Перегляд тексту, пошук і конвеєри": "Конвеєр — це лінія на фабриці: вихід однієї команди одразу йде на вхід наступної.", "Права доступу та перші скрипти": "Права доступу — це ключі від кімнат: хто може читати, змінювати чи запускати файл. Скрипт — рецепт із команд."};
  const workOld = {"Командний рядок: файли та папки": "Більшість серверів не мають графічного інтерфейсу, тож уся робота з ними відбувається в терміналі. Швидка навігація й файлові команди — основа роботи розробника.", "Перегляд тексту, пошук і конвеєри": "grep і конвеєри використовують для пошуку помилок у логах — це перше, що роблять, коли на сервері щось пішло не так.", "Права доступу та перші скрипти": "Помилка «Permission denied» траплялась кожному. Розуміння прав і вміння написати простий скрипт — стандартні вимоги до початківця в DevOps та бекенді."};
  const byTitle = {};
  LESSONS[key].forEach(l => { byTitle[l.t] = l; l.easy = easyOld[l.t]; l.work = workOld[l.t]; });
  const T = t => { if (!byTitle[t]) throw new Error("Немає уроку: " + t); return byTitle[t]; };
  LESSONS[key] = [T("Командний рядок: файли та папки"), T("Перегляд тексту, пошук і конвеєри"), N.find, N.env, T("Права доступу та перші скрипти"), N.logic, N.proc, N.net];
  CHAPTERS[key] = [["Файли й текст", 0], ["Середовище та скрипти", 3], ["Система й мережа", 6]];
  CHAPTERS[key].forEach(([name, from], i, a) => {
    const to = i + 1 < a.length ? a[i + 1][1] : LESSONS[key].length;
    for (let j = from; j < to; j++) LESSONS[key][j].ch = name;
  });
})();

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
