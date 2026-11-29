// Практичні завдання глави «Розкриття параметрів і рядки» (уроки 79–86). Запускаються на сервері (runtime: "remote"), результат перевіряється за stdout і кодом.
// Приклади латиницею там, де результат залежить від локалі (довжина, регістр).
import type { RemoteTask } from "../../../src/tasks/types.ts";
import { base, sh } from "./base.ts";

export const TASKS_09: readonly RemoteTask[] = [
  {
    ...base, id: "bash-substring", lesson: "bash/79", xp: 20,
    title: "Підрядки: розбір дати",
    context: "Дані фіксованого формату розбирають за позиціями без зовнішніх команд: довжину дає ${#s}, а частину рядка ${s:зсув:кількість}. Від'ємний зсув рахує з кінця, але потребує пробілу перед мінусом.",
    brief: [
      "Для <code>d=20261127</code> виведіть рік, місяць і день через дефіс (<code>2026-11-27</code>) розкриттями <code>${d:0:4}</code>, <code>${d:4:2}</code>, <code>${d:6:2}</code>.",
      "Потім виведіть довжину рядка (<code>${#d}</code>) і два останні символи (<code>${d: -2}</code>).",
    ],
    starter: sh`#!/usr/bin/env bash
d=20261127

# TODO 1: рік-місяць-день із \${d:0:4}, \${d:4:2}, \${d:6:2}
# TODO 2: довжина \${#d}
# TODO 3: два останні символи \${d: -2} (пробіл перед мінусом!)
`,
    checks: [
      { on: "stdout", name: "Дата через дефіси", has: "2026-11-27", hint: "echo \"${d:0:4}-${d:4:2}-${d:6:2}\"." },
      { on: "stdout", name: "Довжина й останні символи", equals: "2026-11-27\n8\n27", hint: "Довжина — ${#d}, два останні — ${d: -2}." },
      { on: "source", name: "Зріз з пробілом перед мінусом", matches: "\\$\\{d: -2\\}", hint: "Без пробілу ${d:-2} означало б значення за замовчуванням." },
    ],
  },
  {
    ...base, id: "bash-defaults", lesson: "bash/80", xp: 20,
    title: "Значення за замовчуванням",
    context: "Конфігурація зі середовища часто неповна. Записи з двокрапкою підставляють запасне значення, присвоюють його або додають прапорець лише тоді, коли змінна задана.",
    brief: [
      "Змінна <code>PORT</code> не задана, <code>HOST</code> порожня, <code>VERBOSE=1</code>. Виведіть: <code>${PORT:-8080}</code>, <code>${HOST:-localhost}</code>, значення <code>NAME</code> після <code>: \"${NAME:=guest}\"</code> і прапорець <code>${VERBOSE:+-v}</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
unset PORT NAME
HOST=""
VERBOSE=1

# TODO 1: echo "\${PORT:-8080}"
# TODO 2: echo "\${HOST:-localhost}"
# TODO 3: : "\${NAME:=guest}"; echo "$NAME"
# TODO 4: echo "\${VERBOSE:+-v}"
`,
    checks: [
      { on: "stdout", name: "Запасні значення", has: "8080\nlocalhost\nguest", hint: ":- дає запасне для незаданої й порожньої змінної, := ще й присвоює." },
      { on: "stdout", name: "Прапорець за наявності VERBOSE", equals: "8080\nlocalhost\nguest\n-v", hint: "${VERBOSE:+-v} додає -v лише коли VERBOSE має значення." },
      { on: "source", name: "Використано := і :+", matches: ":=[\\s\\S]*:\\+", hint: "Потрібні і присвоєння ${NAME:=guest}, і додаток ${VERBOSE:+-v}." },
    ],
  },
  {
    ...base, id: "bash-trim-pattern", lesson: "bash/81", xp: 20,
    title: "Видалення за шаблоном: розбір URL",
    context: "Одинарний знак решітки чи відсотка видаляє найкоротший збіг, подвійний найдовший. Трьох розкриттів досить, щоб розібрати URL і ім'я файла без зовнішніх команд.",
    brief: [
      "Для <code>url=https://example.com/path/page.html</code> виведіть чотири рядки: хост (<code>example.com</code>), шлях (<code>/path/page.html</code>), розширення (<code>html</code>) та ім'я файла без розширення (<code>page</code>).",
      "Протокол прибирайте через <code>${url#https://}</code>, хост — через <code>%%/*</code>, шлях через <code>#*/</code>, розширення через <code>##*.</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
url=https://example.com/path/page.html

# TODO: rest=\${url#https://}; host=\${rest%%/*}; path=/\${rest#*/}; file=\${url##*/}; ext=\${file##*.}; name=\${file%.*}
`,
    checks: [
      { on: "stdout", name: "Хост і шлях", has: "example.com\n/path/page.html", hint: "host=${rest%%/*} бере все до першої риски, path=/${rest#*/} — решту." },
      { on: "stdout", name: "Розширення й ім'я", equals: "example.com\n/path/page.html\nhtml\npage", hint: "${file##*.} лишає лише розширення, ${file%.*} відкидає його." },
      { on: "source", name: "Використано розкриття ## і %%", matches: "(##[\\s\\S]*%%|%%[\\s\\S]*##)", hint: "Подвійні знаки беруть найдовший збіг." },
    ],
  },
  {
    ...base, id: "bash-replace", lesson: "bash/82", xp: 20,
    title: "Заміна всередині змінної",
    context: "Bash замінює текст у змінній без sed: одна коса риска змінює перше входження, дві всі, а прив'язки #, % обмежують заміну початком чи кінцем. Шаблон тут глоб, а не регулярний вираз.",
    brief: [
      "Для <code>s=2026-11-27</code> виведіть чотири рядки: усі дефіси на крапки (<code>2026.11.27</code>), лише перший дефіс (<code>2026.11-27</code>), усі дефіси видалено (<code>20261127</code>) і заміну на початку <code>2026</code> на <code>YEAR</code> (<code>YEAR-11-27</code>).",
    ],
    starter: sh`#!/usr/bin/env bash
s=2026-11-27

# TODO: \${s//-/.}  \${s/-/.}  \${s//-/}  \${s/#2026/YEAR}
`,
    checks: [
      { on: "stdout", name: "Усі й перша заміна", has: "2026.11.27\n2026.11-27", hint: "Дві риски замінюють усі входження, одна лише перше." },
      { on: "stdout", name: "Видалення й заміна на початку", equals: "2026.11.27\n2026.11-27\n20261127\nYEAR-11-27", hint: "${s//-/} видаляє, а ${s/#2026/YEAR} змінює лише початок." },
      { on: "source", name: "Використано // і /#", matches: "//[\\s\\S]*/#", hint: "Потрібні і заміна всіх входжень, і прив'язка до початку." },
    ],
  },
  {
    ...base, id: "bash-case-expansion", lesson: "bash/83", xp: 20,
    title: "Регістр: розкриття ^^ і ,,",
    context: "Зміна регістру вбудована в Bash 4+: подвійні знаки діють на весь рядок, одинарні на першу літеру. Для порівнянь без урахування регістру обидва боки приводять до малих літер.",
    brief: [
      "Для <code>s=\"Hello World\"</code> виведіть великими (<code>${s^^}</code>) і малими (<code>${s,,}</code>) літерами. Для <code>t=\"iteris course\"</code> виведіть із великої літери першу (<code>${t^}</code>).",
      "Потім для <code>a=YES</code>, <code>b=yes</code> виведіть <code>однакові</code>, якщо <code>[[ ${a,,} == ${b,,} ]]</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
s="Hello World"
t="iteris course"
a=YES
b=yes

# TODO 1: \${s^^} і \${s,,}
# TODO 2: \${t^}
# TODO 3: [[ \${a,,} == \${b,,} ]] && echo "однакові"
`,
    checks: [
      { on: "stdout", name: "Великі й малі літери", has: "HELLO WORLD\nhello world", hint: "${s^^} усе великими, ${s,,} усе малими." },
      { on: "stdout", name: "Перша літера й порівняння", equals: "HELLO WORLD\nhello world\nIteris course\nоднакові", hint: "${t^} змінює лише першу літеру; порівняння роблять після ${a,,} і ${b,,}." },
      { on: "source", name: "Використано ^^ і ,,", matches: "\\^\\^[\\s\\S]*,,", hint: "Подвійні знаки діють на весь рядок." },
    ],
  },
  {
    ...base, id: "bash-printf-format", lesson: "bash/84", xp: 20,
    title: "printf: формати, -v і %q",
    context: "printf форматує числа й рядки, ключ -v записує результат у змінну без підоболонки, а %q екранує текст для безпечного повторного використання в оболонці.",
    brief: [
      "Виведіть чотири рядки: рядок із <code>printf -v line '%05d-%s' 42 abc</code> (<code>00042-abc</code>), число 255 у шістнадцятковому вигляді (<code>ff</code>), безпечно екрановане <code>a b</code> через <code>%q</code> (<code>a\\ b</code>) і число 3.14159 із двома знаками (<code>3.14</code>).",
    ],
    starter: sh`#!/usr/bin/env bash
# TODO 1: printf -v line '%05d-%s' 42 abc; echo "$line"
# TODO 2: printf '%x\n' 255
# TODO 3: printf '%q\n' "a b"
# TODO 4: printf '%.2f\n' 3.14159
`,
    checks: [
      { on: "stdout", name: "Рядок із нулями та шістнадцяткове число", has: "00042-abc\nff", hint: "%05d доповнює нулями до п'яти цифр, %x друкує шістнадцяткове." },
      { on: "stdout", name: "Екранування й округлення", equals: "00042-abc\nff\na\\ b\n3.14", hint: "%q додає зворотний слеш перед пробілом, %.2f залишає два знаки після крапки." },
      { on: "source", name: "Використано printf -v", matches: "printf\\s+-v\\s+line", hint: "printf -v line ... записує результат у змінну." },
    ],
  },
  {
    ...base, id: "bash-parse-string", lesson: "bash/85", xp: 25,
    title: "Розбір рядка «ключ=значення;…»",
    context: "Рядок із парами розбирають без зовнішніх команд: IFS і read розрізають за роздільником, а розкриття параметрів ділять кожну пару на ключ і значення. Ключі в асоціативному масиві потім сортують для стабільного виводу.",
    brief: [
      "Розріжте рядок <code>host=localhost;port=8080;debug=true</code> за крапкою з комою в масив (<code>IFS=';' read -ra pairs</code>). У асоціативний масив <code>cfg</code> запишіть кожну пару (ключ — <code>${kv%%=*}</code>, значення — <code>${kv#*=}</code>).",
      "Виведіть пари у вигляді <code>ключ -&gt; значення</code>, відсортовані за ключем.",
    ],
    starter: sh`#!/usr/bin/env bash
line="host=localhost;port=8080;debug=true"
declare -A cfg

# TODO 1: IFS=';' read -ra pairs <<< "$line"
# TODO 2: for kv in ...: cfg[\${kv%%=*}]=\${kv#*=}
# TODO 3: вивести "ключ -> значення" у порядку сортування ключів
`,
    checks: [
      { on: "stdout", name: "Пари за алфавітом ключів", equals: "debug -> true\nhost -> localhost\nport -> 8080", hint: "Ключі беріть із sort: порядок в асоціативного масиву не гарантований." },
      { on: "source", name: "Розрізання через IFS і read -ra", matches: "IFS=';'\\s+read\\s+-ra", hint: "IFS=';' read -ra pairs <<< \"$line\"." },
      { on: "source", name: "Розбір пари розкриттями", matches: "%%=\\*[\\s\\S]*#\\*=", hint: "Ключ: ${kv%%=*}, значення: ${kv#*=}." },
    ],
  },
  {
    ...base, id: "bash-indirect", lesson: "bash/86", xp: 25,
    title: "Непряме розкриття: конфіг за середовищем",
    context: "Коли ім'я змінної відоме лише під час виконання, її читають через ${!name}. Імена з префіксом показує ${!prefix@}, а присвоєння за динамічним іменем безпечніше робити через printf -v, ніж через eval.",
    brief: [
      "Змінні <code>db_dev</code> і <code>db_prod</code> задано. Для <code>env=prod</code> виведіть значення змінної <code>db_$env</code> (через <code>${!var}</code>), потім усі імена за префіксом <code>db_</code> (<code>${!db_@}</code>).",
      "Далі через <code>printf -v \"$name\" '%s' stage.local</code> створіть змінну <code>db_stage</code> (<code>name=db_stage</code>) і виведіть її значення через <code>${!name}</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
db_dev=dev.local
db_prod=prod.local
env=prod

# TODO 1: var="db_$env"; echo "\${!var}"
# TODO 2: echo "\${!db_@}"
# TODO 3: name=db_stage; printf -v "$name" '%s' stage.local; echo "\${!name}"
`,
    checks: [
      { on: "stdout", name: "Значення за динамічним іменем", has: "prod.local", hint: "var=\"db_$env\"; echo \"${!var}\" читає змінну db_prod." },
      { on: "stdout", name: "Імена за префіксом і нова змінна", equals: "prod.local\ndb_dev db_prod\nstage.local", hint: "${!db_@} друкує імена db_dev і db_prod; printf -v створює db_stage." },
      { on: "source", name: "Використано ${!…} і printf -v", matches: "\\$\\{![\\s\\S]*printf\\s+-v", hint: "Потрібні непряме розкриття і printf -v." },
    ],
  },
];
