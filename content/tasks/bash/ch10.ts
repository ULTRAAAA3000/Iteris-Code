// Практичні завдання глави «Помилки й надійні скрипти» (уроки 87–92). Запускаються на сервері (runtime: "remote"), результат перевіряється за stdout і кодом.
// Суворі режими випробовують у підоболонках ( … ), щоб зупинка не обривала весь скрипт, а повідомлення відправляють у stdout через 2>&1.
import type { RemoteTask } from "../../../src/tasks/types.ts";
import { base, sh } from "./base.ts";

export const TASKS_10: readonly RemoteTask[] = [
  {
    ...base, id: "bash-set-e", lesson: "bash/87", xp: 20,
    title: "set -e: зупинка й винятки",
    context: "Режим set -e зупиняє скрипт на першій невдалій команді, але команди в умові if чи ліворуч від || вважаються обробленими. Підоболонка ( ) дозволяє випробувати це, не обриваючи основний скрипт.",
    brief: [
      "У трьох підоболонках з <code>set -e</code> виконайте: <code>false; echo \"не дійде\"</code> (виведіть після неї <code>код: $?</code> — має бути <code>код: 1</code>), <code>if false; then :; fi; echo \"дійшли\"</code> і <code>false || true; echo \"захищено\"</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
# TODO 1: ( set -e; false; echo "не дійде" ); echo "код: $?"
# TODO 2: ( set -e; if false; then :; fi; echo "дійшли" )
# TODO 3: ( set -e; false || true; echo "захищено" )
`,
    checks: [
      { on: "stdout", name: "Зупинка на false", has: "код: 1", hint: "( set -e; false; echo \"не дійде\" ); echo \"код: $?\" — слово «не дійде» не друкується." },
      { on: "stdout", name: "Умова if і || true не зупиняють", equals: "код: 1\nдійшли\nзахищено", hint: "if false і false || true — оброблені помилки, тож set -e не зупиняє." },
      { on: "stdout", name: "Слово «не дійде» не виведено", matches: "^(?![\\s\\S]*не дійде)[\\s\\S]*$", hint: "Після false у першій підоболонці виконання має припинитись." },
      { on: "source", name: "Використано set -e", matches: "set\\s+-e", hint: "Режим вмикається командою set -e у підоболонці." },
    ],
  },
  {
    ...base, id: "bash-set-u", lesson: "bash/88", xp: 20,
    title: "set -u: безпечне читання змінних",
    context: "Під set -u читання незаданої змінної зупиняє скрипт. Безпечні шляхи: розкриття з порожнім значенням за замовчуванням і перевірка [[ -v ]], яка відрізняє задану змінну від незаданої.",
    brief: [
      "Виведіть безпечно прочитану незадану змінну у вигляді <code>[]</code> (<code>echo \"[${undefined-}]\"</code>), потім <code>є</code>, якщо змінна <code>defined=1</code> задана (<code>[[ -v defined ]]</code>).",
      "Далі виконайте в підоболонці <code>( set -u; echo \"$nope\" ) 2&gt;/dev/null</code> і виведіть <code>помилка зловлена</code>, якщо вона завершилась помилкою (<code>|| echo …</code>).",
    ],
    starter: sh`#!/usr/bin/env bash
defined=1

# TODO 1: echo "[\${undefined-}]"
# TODO 2: [[ -v defined ]] && echo "є"
# TODO 3: ( set -u; echo "$nope" ) 2>/dev/null || echo "помилка зловлена"
`,
    checks: [
      { on: "stdout", name: "Безпечне читання дає порожнє значення", has: "[]", hint: "${undefined-} не викликає помилки навіть під set -u." },
      { on: "stdout", name: "Перевірка заданості й помилка set -u", equals: "[]\nє\nпомилка зловлена", hint: "( set -u; echo \"$nope\" ) завершується помилкою, тому спрацьовує || echo." },
      { on: "source", name: "Використано [[ -v ]] і set -u", matches: "\\[\\[\\s+-v\\s+defined[\\s\\S]*set\\s+-u", hint: "Потрібні перевірка [[ -v defined ]] і підоболонка з set -u." },
    ],
  },
  {
    ...base, id: "bash-pipefail", lesson: "bash/89", xp: 20,
    title: "pipefail і PIPESTATUS",
    context: "Конвеєр повертає код останньої ланки, тому збій попередньої губиться. Режим pipefail робить увесь конвеєр невдалим, а масив PIPESTATUS показує код кожної ланки окремо.",
    brief: [
      "Виведіть код конвеєра <code>false | true</code> без <code>pipefail</code> (<code>без: 0</code>) і з <code>set -o pipefail</code> (<code>з pipefail: 1</code>).",
      "Потім виконайте <code>true | false | true</code> і виведіть коди всіх ланок через <code>${PIPESTATUS[*]}</code>: <code>0 1 0</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
# TODO 1: false | true; echo "без: $?"
# TODO 2: set -o pipefail; false | true; echo "з pipefail: $?"
# TODO 3: true | false | true; echo "\${PIPESTATUS[*]}"
`,
    checks: [
      { on: "stdout", name: "Без pipefail код 0, з ним 1", has: "без: 0\nз pipefail: 1", hint: "Без pipefail береться код останньої ланки (true), з ним — останній ненульовий." },
      { on: "stdout", name: "Коди ланок", equals: "без: 0\nз pipefail: 1\n0 1 0", hint: "echo \"${PIPESTATUS[*]}\" читайте одразу після конвеєра." },
      { on: "source", name: "Використано pipefail і PIPESTATUS", matches: "pipefail[\\s\\S]*PIPESTATUS", hint: "Потрібні set -o pipefail і масив PIPESTATUS." },
    ],
  },
  {
    ...base, id: "bash-trap-err", lesson: "bash/90", xp: 25,
    title: "trap ERR і EXIT",
    context: "ERR-пастка показує, яка команда впала, а EXIT-пастка гарантує прибирання. Разом із set -eE вони дають діагностику й чисте завершення навіть у разі збою.",
    brief: [
      "У підоболонці з <code>set -eE</code> задайте <code>trap 'echo \"ERR: $BASH_COMMAND\"' ERR</code> та <code>trap 'echo прибрано' EXIT</code>, а потім виконайте <code>false</code>.",
      "Поза підоболонкою виведіть <code>код: $?</code>. Очікується: <code>ERR: false</code>, <code>прибрано</code>, <code>код: 1</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
# TODO: ( set -eE; trap 'echo "ERR: $BASH_COMMAND"' ERR; trap 'echo прибрано' EXIT; false )
# потім echo "код: $?"
`,
    checks: [
      { on: "stdout", name: "ERR показує невдалу команду", has: "ERR: false", hint: "$BASH_COMMAND містить команду, що впала." },
      { on: "stdout", name: "Порядок: ERR, EXIT, код", equals: "ERR: false\nприбрано\nкод: 1", hint: "Спершу ERR-обробник, потім завершення з EXIT-обробником; код підоболонки 1." },
      { on: "source", name: "Обидві пастки", matches: "trap[^\\n]*ERR[\\s\\S]*trap[^\\n]*EXIT|trap[^\\n]*EXIT[\\s\\S]*trap[^\\n]*ERR", hint: "Потрібні trap … ERR і trap … EXIT." },
    ],
  },
  {
    ...base, id: "bash-debug", lesson: "bash/91", xp: 25,
    title: "set -x і bash -n",
    context: "xtrace показує команди після розкриттів, і його вивід можна зберегти у файл, не засмічуючи stdout. А bash -n перевіряє синтаксис скрипта, не запускаючи його.",
    brief: [
      "У підоболонці з <code>PS4='+ '</code> і <code>set -x</code> виконайте <code>a=1</code>, <code>b=2</code>, переспрямувавши stderr у <code>trace.txt</code> (<code>2&gt;trace.txt</code> після дужок), і виведіть файл: <code>+ a=1</code>, <code>+ b=2</code>.",
      "Потім створіть <code>good.sh</code> (<code>echo ok</code>) і, якщо <code>bash -n good.sh</code> успішна, виведіть <code>синтаксис OK</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"

# TODO 1: ( PS4='+ '; set -x; a=1; b=2 ) 2>trace.txt; cat trace.txt
# TODO 2: echo 'echo ok' > good.sh; bash -n good.sh && echo "синтаксис OK"
`,
    checks: [
      { on: "stdout", name: "Трасування у файлі", has: "+ a=1\n+ b=2", hint: "Переспрямуйте stderr підоболонки: ( ... ) 2>trace.txt." },
      { on: "stdout", name: "Трасування й перевірка синтаксису", equals: "+ a=1\n+ b=2\nсинтаксис OK", hint: "bash -n good.sh && echo \"синтаксис OK\"." },
      { on: "source", name: "Використано set -x і bash -n", matches: "set\\s+-x[\\s\\S]*bash\\s+-n", hint: "Потрібні set -x для трасування і bash -n для перевірки синтаксису." },
    ],
  },
  {
    ...base, id: "bash-defensive-header", lesson: "bash/92", xp: 30,
    title: "Захисна шапка: die і require_cmd",
    context: "Надійний скрипт одразу перевіряє залежності й повідомляє про відсутню програму зрозуміло й з окремим кодом. Для цього потрібні функції die та require_cmd на основі command -v.",
    brief: [
      "Допишіть <code>die</code> (друкує <code>помилка: …</code> у stderr й завершується з кодом другого аргументу) і <code>require_cmd</code> (через <code>command -v</code>, при відсутності — <code>die \"потрібна програма $1\" 3</code>).",
      "Рядки нижче викликають <code>require_cmd bash</code> (виведіть <code>bash знайдено</code>), а потім у підоболонці з <code>2&gt;&amp;1</code> — <code>require_cmd no_such_tool_xyz</code> і код.",
    ],
    starter: sh`#!/usr/bin/env bash
die() {
  # TODO: echo "помилка: $1" >&2; exit "\${2:-1}"
  :
}
require_cmd() {
  # TODO: command -v "$1" >/dev/null || die "потрібна програма $1" 3
  :
}

require_cmd bash && echo "bash знайдено"
( require_cmd no_such_tool_xyz ) 2>&1
echo "код: $?"
`,
    checks: [
      { on: "stdout", name: "Наявну програму знайдено", has: "bash знайдено", hint: "command -v bash повертає 0, тож die не викликається." },
      { on: "stdout", name: "Відсутню програму виявлено з кодом 3", equals: "bash знайдено\nпомилка: потрібна програма no_such_tool_xyz\nкод: 3", hint: "die друкує повідомлення в stderr (його переспрямовано 2>&1) і завершує підоболонку з кодом 3." },
      { on: "source", name: "Перевірка через command -v", matches: "command\\s+-v\\s+\"\\$1\"", hint: "Наявність програми перевіряє command -v \"$1\" >/dev/null." },
    ],
  },
];
