import { sh } from "../bash/sh.js";

export const LESSONS_08 = [
  {
    t: "Pull request і GitHub Flow",
    ch: "Робочі процеси, хуки й проєкти",
    easy: "Pull request — це не команда Git, а прохання до команди: «подивіться мою гілку й злийте її в main». Вся колективна розробка тримається на простому ритмі: гілка, коміти, запит, огляд, злиття.",
    p: [
      "Сам Git нічого не знає про «pull request». Це можливість платформи (GitHub, GitLab, Bitbucket) навколо звичайних гілок: ви відправляєте гілку на сервер і просите команду переглянути зміни перед тим, як вони потраплять в основну лінію. Платформа показує різницю між вашою гілкою та main, дає місце для коментарів і запускає автоматичні перевірки. У GitLab це називають merge request, суть та сама.",
      "Найпростіший процес для команд називають <b>GitHub Flow</b>. Його правила короткі: гілка <code>main</code> завжди має бути робочою й готовою до випуску. Будь-яку нову роботу починають із нової гілки від main з осмисленою назвою. Коміти роблять часто, гілку регулярно відправляють на сервер. Коли робота готова (або потрібна порада), відкривають pull request. Після огляду й успішних перевірок гілку зливають у main і видаляють.",
      "Типовий цикл у командах виглядає так: <code>git switch main</code>, <code>git pull</code>, <code>git switch -c fix-login</code>, правки й коміти, <code>git push -u origin fix-login</code>, відкриття pull request-а на сайті, відповіді на коментарі (нові коміти в ту саму гілку автоматично потрапляють у запит), злиття кнопкою, а потім <code>git switch main</code>, <code>git pull</code> і <code>git branch -d fix-login</code>. Кожен крок ви вже знаєте з попередніх глав.",
      "Платформи пропонують кілька способів злиття запиту. <b>Merge commit</b> зберігає всі коміти гілки й додає коміт злиття. <b>Squash and merge</b> зводить гілку до одного коміту в main, що дає чисту історію ціною втрати дрібних комітів. <b>Rebase and merge</b> переносить коміти поверх main без merge-коміту. Вибір — питання домовленості команди; багато проєктів налаштовують один дозволений спосіб.",
      "Добрий pull request невеликий і зосереджений на одній меті: його легко переглянути, і ризик менший. Опис пояснює <i>навіщо</i> зміна (а не лише <i>що</i> змінено), посилається на завдання й містить інструкцію перевірки. Гілку тримають оновленою відносно main (rebase або merge), а перед запитом переглядають власний diff очима рецензента: це знаходить половину зауважень ще до огляду.",
      "Рев'ю — розмова, а не екзамен. Автор пояснює рішення й відкритий до змін, рецензент критикує код, а не людину, і розрізняє обов'язкові зауваження від побажань. Правки за коментарями додають новими комітами, а не переписують історію, поки йде обговорення; приберіть чернетки (squash чи fixup) вже перед злиттям, якщо так заведено в команді.",
      "Захист гілки main на платформі доповнює процес: правила «лише через pull request», «потрібне одне схвалення», «потрібні успішні перевірки», «заборонити force-push». Тоді навіть випадкова команда <code>git push origin main</code> буде відхилена сервером. Так сама структура сервера змушує команду працювати дисципліновано, а не лише домовленості.",
    ],
    code: [
      sh`#!/usr/bin/env bash
# GitHub Flow у мініатюрі: гілка, push, «злиття запиту» на сервері, прибирання
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
git switch -q -c fix-login
echo 2 > login.txt && git add login.txt && git commit -q -m "Виправ вхід"
git push -q -u origin fix-login
git switch -q main
git merge -q --no-ff -m "Злий запит: виправ вхід" fix-login
git push -q origin main
git push -q origin --delete fix-login
git branch -d fix-login > /dev/null
git --git-dir="$srv/origin.git" branch --format='%(refname:short)'
git log --format=%s --first-parent`,
      sh`#!/usr/bin/env bash
# squash and merge: вся гілка одним комітом у main
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature
echo 2 > a.txt && git add a.txt && git commit -q -m "WIP 1"
echo 3 > b.txt && git add b.txt && git commit -q -m "WIP 2"
git switch -q main
git merge -q --squash feature
git commit -q -m "Функція (запит №1)"
git log --format=%s
git rev-list --merges --count HEAD`,
      sh`#!/usr/bin/env bash
# request-pull: текстовий «запит» без платформи
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
git tag -a base -m "База"
echo 2 > g.txt && git add g.txt && git commit -q -m "Нова функція"
git tag -a ready -m "Готово до огляду"
git push -q origin main ready
git request-pull base "$srv/origin.git" ready | grep -c 'Нова функція'`,
      sh`#!/usr/bin/env bash
# аварія: видалити на сервері гілку, якої немає, код 1
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
git push origin --delete нема-такої-гілки`,
    ],
    note: "Pull request — функція платформи навколо гілок. GitHub Flow: main завжди робоча, робота йде в окремих гілках, після рев'ю гілку зливають і видаляють. Способи злиття: merge commit, squash та rebase.",
    work: "Майже всі команди працюють через pull request-и: вони дають рев'ю, автоматичні перевірки й журнал рішень. Правила захисту main на сервері гарантують, що навіть помилковий push туди не пройде.",
    tasks: [
      "З яких кроків складається GitHub Flow і яку роль у ньому відіграє pull request?",
      "Чим відрізняються merge commit, squash and merge та rebase and merge під час злиття запиту?",
    ],
  },
  {
    t: "Trunk-based development і GitFlow",
    ch: "Робочі процеси, хуки й проєкти",
    easy: "Команди домовляються про «правила руху» гілок. Одні тримають безліч довгих гілок для релізів, інші майже все роблять у головній лінії короткими кроками. Обидва підходи працюють, якщо команда їх дотримується.",
    p: [
      "Крім GitHub Flow, відомі ще два популярні підходи. <b>GitFlow</b> — це детальна модель з кількома постійними та тимчасовими гілками: <code>main</code> зберігає лише випущені версії, <code>develop</code> збирає поточну роботу, гілки <code>feature/*</code> відходять від develop, для підготовки релізу створюють <code>release/*</code>, а термінові виправлення йдуть у <code>hotfix/*</code> від main. Кожна гілка зливається у відповідні основні гілки з merge-комітами.",
      "GitFlow зручний там, де є <b>чіткі версії</b>, що підтримуються паралельно: бібліотеки, мобільні додатки, продукти з довгими циклами випуску й тестування. Ціна — складність: багато гілок, часті злиття між ними, ризик розходжень. Для веб-сервісів, які розгортають багато разів на день, така модель здається надмірною. Її автор навіть радив не застосовувати її там, де достатньо простішої схеми.",
      "<b>Trunk-based development</b> (розробка від магістралі) — протилежна ідея: є одна головна гілка <code>main</code> (trunk), і всі інтегрують зміни в неї <b>часто</b>, щонайменше щодня. Гілки живуть годинами або добу, а іноді комітять прямо в main (для невеликих команд зі сильними перевірками). Недороблені функції ховають за <i>feature flags</i> (перемикачами), щоб код у main був безпечним навіть без готової функції.",
      "Переваги trunk-based: мінімум конфліктів (гілки короткі), швидкий зворотний зв'язок від CI, проста історія й безперервний випуск. Вимоги: хороші автоматичні тести, культура маленьких комітів, feature flags, швидкий rev'ю. Без цього часта інтеграція у main може ламати збірку, тож модель потребує зрілого процесу, а не лише рішення «давайте всі пишемо в main».",
      "Як вибрати? Дивіться на ритм випуску й масштаб. Постійний потік змін і сильна автоматизація, то trunk-based або GitHub Flow. Окремі релізи з підтримкою старих версій, то GitFlow або його спрощені варіанти (наприклад, гілки <code>release/1.x</code> від main для виправлень). Часто команди беруть гібрид: головна лінія плюс короткі гілки плюс окремі гілки підтримуваних версій.",
      "Незалежно від моделі працюють спільні правила: назви гілок підказують призначення (<code>feature/</code>, <code>fix/</code>, <code>release/</code>), основні гілки захищені, злиття відбувається через рев'ю, а випуски позначаються тегами. Git не нав'язує модель, він дає інструменти, і вирішувати, як ними користуватися, має команда. Важливо записати правила в CONTRIBUTING.md, щоб новачки не вгадували.",
      "Для вашого навчального проєкту вистачить найпростішого: main плюс короткі гілки завдань. Але розуміти GitFlow корисно, бо ви зустрінете його в багатьох великих проєктах і корпоративних репозиторіях. Далі ми побачимо, як виглядає випуск релізу командами Git у такому процесі, і спробуємо його на практиці.",
    ],
    code: [
      sh`#!/usr/bin/env bash
# GitFlow: feature -> develop -> release -> main з тегом
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 0 > f.txt && git add f.txt && git commit -q -m "Початковий реліз"
git switch -q -c develop
git switch -q -c feature/search
echo 1 > search.txt && git add search.txt && git commit -q -m "Додай пошук"
git switch -q develop
git merge -q --no-ff -m "Злий feature/search" feature/search
git switch -q -c release/1.1
echo "1.1" > VERSION && git add VERSION && git commit -q -m "Підготуй реліз 1.1"
git switch -q main
git merge -q --no-ff -m "Реліз 1.1" release/1.1
git tag -a v1.1 -m "Версія 1.1"
git log --first-parent --format=%s
git describe --tags`,
      sh`#!/usr/bin/env bash
# hotfix від main повертається і в main, і в develop
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 0 > f.txt && git add f.txt && git commit -q -m "Реліз"
git branch develop
git switch -q -c hotfix/crash
echo fix > fix.txt && git add fix.txt && git commit -q -m "Виправ збій"
git switch -q main
git merge -q --no-ff -m "Hotfix: збій" hotfix/crash
git tag v1.0.1
git switch -q develop
git merge -q --no-ff -m "Підтягни hotfix" hotfix/crash
ls`,
      sh`#!/usr/bin/env bash
# Trunk-based: короткі гілки, швидке злиття в main, feature flag у конфігу
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo "new_search=off" > flags.txt && git add flags.txt && git commit -q -m "Додай прапорець new_search"
git switch -q -c short-lived
echo "код пошуку (вимкнено)" > search.txt && git add search.txt && git commit -q -m "Додай код пошуку за прапорцем"
git switch -q main
git merge -q --ff-only short-lived
git branch -d short-lived > /dev/null
git log --format=%s
cat flags.txt`,
      sh`#!/usr/bin/env bash
# аварія: гілка release/1.0 уже існує, створити її вдруге не вдасться (код 128)
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git branch release/1.0
git branch release/1.0`,
    ],
    note: "GitFlow має main, develop, feature, release і hotfix, а trunk-based тримає одну головну гілку з короткими гілками та feature flags. Вибір залежить від ритму випуску й зрілості автоматизації, а правила записують у CONTRIBUTING.md.",
    work: "Проєкти з підтримкою кількох версій використовують гілки release і hotfix, а сервіси з постійним випуском тяжіють до trunk-based із прапорцями функцій. Багато команд мають гібрид, і головне — єдині записані правила.",
    tasks: [
      "Які гілки є в GitFlow і з якої гілки відходять feature, release та hotfix?",
      "Що таке trunk-based development і навіщо в ньому потрібні feature flags?",
    ],
  },
  {
    t: "Conventional Commits і чисті коміти",
    ch: "Робочі процеси, хуки й проєкти",
    easy: "Єдиний формат повідомлень робить історію читабельною для людей і програм. З тем «feat: …» і «fix: …» інструменти самі збирають список змін, а ви за секунду бачите, що за коміт перед вами.",
    p: [
      "Повідомлення комітів читають частіше, ніж пишуть. Коли в команді кожен пише по-своєму («правки», «ще ж», «fix stuff»), історія втрачає цінність. Специфікація <b>Conventional Commits</b> пропонує простий формат: <code>тип(область): короткий опис</code>. Наприклад, <code>feat(auth): додай вхід через пошту</code> або <code>fix: виправ округлення суми</code>. Область у дужках необов'язкова.",
      "Типи мають сталий зміст. <code>feat</code> — нова можливість для користувача, <code>fix</code> — виправлення помилки, <code>docs</code> — лише документація, <code>style</code> — форматування без зміни логіки, <code>refactor</code> — зміна коду без нових функцій і виправлень, <code>test</code> — тести, <code>chore</code> — службові зміни (залежності, збірка), <code>perf</code> — прискорення. Тип одразу каже, чи варто вам дивитись у цей коміт.",
      "Несумісні зміни позначають знаком оклику після типу (<code>feat!: змінити формат відповіді</code>) і/або блоком <code>BREAKING CHANGE:</code> у тілі. Інструменти семантичного версіонування читають ці позначки: <code>fix</code> піднімає патч-версію, <code>feat</code> мінорну, а несумісна зміна мажорну. Так номер версії обчислюється автоматично з історії, а не вигадується вручну.",
      "Структура повідомлення: перший рядок — тема (до 50–72 символів, у наказовому способі, без крапки в кінці), порожній рядок, потім тіло, що пояснює <i>чому</i> змінено (а не що, бо це видно з diff), і за потреби «футер» із посиланнями на завдання (<code>Closes #42</code>). Багато символів у темі означає, що коміт, ймовірно, робить забагато: розбийте його.",
      "Чисті коміти — <b>атомарні</b>: кожен вирішує одну задачу й залишає проєкт робочим. Їх легко рев'ювати, скасовувати через revert, переносити cherry-pick і шукати через bisect. Змішаний коміт «виправив помилку, відформатував файли й додав функцію» руйнує всі ці переваги. Інструменти <code>git add -p</code> та <code>rebase -i</code> допомагають розкласти роботу на атомарні кроки.",
      "Ефективна перевага формату — автоматизація. З історії зі стандартними темами легко отримати журнал змін: <code>git log --grep='^feat' --format=%s</code> дасть список нових можливостей, а <code>--grep='^fix'</code> виправлень. Утиліти на кшталт <code>semantic-release</code> чи <code>git-cliff</code> роблять із цього готовий CHANGELOG і автоматично випускають версії.",
      "Дотримання формату можна автоматизувати хуком <code>commit-msg</code>, який відхиляє нестандартні повідомлення (докладніше в наступному уроці), або перевіркою в CI. Але формат — це не самоціль: він має допомагати команді. Якщо правила дратують і їх обходять, спрощуйте їх. Краще мати прості погоджені правила, ніж ідеальну специфікацію, яку ніхто не виконує.",
    ],
    code: [
      sh`#!/usr/bin/env bash
# Журнал змін з історії за типами комітів
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
for m in "feat: додай вхід" "fix: виправ округлення" "docs: опиши запуск" "feat(search): додай фільтри" "chore: онови залежності"; do
  echo "$m" >> log.txt; git add log.txt; git commit -q -m "$m"
done
echo "Нові можливості:"; git log --reverse --grep='^feat' --format='- %s'
echo "Виправлення:"; git log --reverse --grep='^fix' --format='- %s'`,
      sh`#!/usr/bin/env bash
# Позначка несумісної зміни й перевірка форматом
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt
git commit -q -m "feat!: змінити формат відповіді" -m "BREAKING CHANGE: поле name тепер називається title"
git log -1 --format=%s
git log -1 --format=%b | head -1`,
      sh`#!/usr/bin/env bash
# Функція-перевірка теми комітів за шаблоном
check() { echo "$1" | grep -Eq '^(feat|fix|docs|style|refactor|test|chore|perf)(\([a-z0-9-]+\))?!?: .+'; }
for m in "feat: додай вхід" "fix(api): виправ помилку" "правки" "Feat: з великої літери"; do
  if check "$m"; then echo "ok: $m"; else echo "відхилено: $m"; fi
done`,
      sh`#!/usr/bin/env bash
# аварія: нестандартна тема не проходить перевірку формату, код 1
msg="правки"
echo "$msg" | grep -Eq '^(feat|fix|docs|chore)(\([a-z0-9-]+\))?!?: .+'`,
    ],
    note: "Conventional Commits задають тему «тип(область): опис»: feat, fix, docs, refactor, chore та інші; знак ! чи BREAKING CHANGE позначає несумісну зміну. Атомарні коміти й стандартні теми дозволяють автоматично збирати журнал змін і версії.",
    work: "Команди з Conventional Commits автоматично генерують CHANGELOG і номери версій, а git log --grep='^feat' за секунду показує нові можливості релізу. Атомарні коміти полегшують revert, bisect і cherry-pick.",
    tasks: [
      "З яких частин складається тема коміту за Conventional Commits і що означають типи feat та fix?",
      "Чому коміти мають бути атомарними і як формат допомагає автоматично збирати журнал змін?",
    ],
  },
  {
    t: "Хуки: pre-commit і commit-msg",
    ch: "Робочі процеси, хуки й проєкти",
    easy: "Хуки — це сторожі на вході: невеликі скрипти, які Git запускає перед комітом чи після нього. Скрипт може відмовити, і тоді коміт не створиться: так відсікають помилки ще до появи в історії.",
    p: [
      "Git дозволяє запускати ваші скрипти в певні моменти роботи. Ці скрипти називають <b>хуками</b> (hooks), і лежать вони в папці <code>.git/hooks</code>, кожен під фіксованою назвою без розширення: <code>pre-commit</code>, <code>commit-msg</code>, <code>pre-push</code> та інші. Щоб хук запрацював, файл має бути <b>виконуваним</b> (<code>chmod +x</code>). У новому репозиторії там лежать приклади з суфіксом <code>.sample</code>, які за замовчуванням неактивні.",
      "Логіка проста: якщо хук завершується з <b>ненульовим кодом</b>, відповідна дія Git скасовується. Хук <code>pre-commit</code> запускається перед створенням коміту, до того як вводиться повідомлення. Він ідеальний для перевірок вмісту: лінтер, форматування, пошук забутих <code>TODO</code> чи налагоджувальних виводів, сканування секретів. Якщо перевірка падає, коміт не створюється, і ви виправляєте проблему.",
      "Хук <code>commit-msg</code> отримує <b>шлях до файла</b> з повідомленням коміту як перший аргумент. Він читає його й може відхилити (наприклад, якщо повідомлення не відповідає Conventional Commits) або навіть змінити файл, додавши номер завдання з назви гілки. Хук <code>prepare-commit-msg</code> формує початковий текст, <code>post-commit</code> запускається після коміту (для сповіщень, без права скасувати).",
      "Хуки інших подій: <code>pre-push</code> виконується перед відправленням (запустити тести перед push), <code>pre-rebase</code> захищає від rebase гілок, які не можна переписувати, <code>post-merge</code> і <code>post-checkout</code> реагують на зміни гілки (оновити залежності). На сервері діють <code>pre-receive</code> та <code>update</code>: вони можуть відхилити прийом коміту, наприклад заборонити прямий push у main.",
      "Важливе обмеження: папка <code>.git/hooks</code> <b>не входить в історію</b> і не клонується. Тому хуки не передаються колегам автоматично. Щоб поділитись ними, зберігайте скрипти в репозиторії (скажімо, в папці <code>.githooks</code>) і вмикайте налаштуванням <code>git config core.hooksPath .githooks</code>. Існують і інструменти (pre-commit, Husky, lefthook), що керують хуками й встановлюють їх однією командою.",
      "Хуки можна обійти: <code>git commit --no-verify</code> (<code>-n</code>) пропускає pre-commit і commit-msg, а <code>git push --no-verify</code> пропускає pre-push. Це свідомо залишено для екстрених випадків. Тому хуки на клієнті — зручність і перший бар'єр, а не гарантія. Справжню гарантію дають перевірки на сервері й в CI, де обійти їх не можна.",
      "Пишіть хуки <b>швидкими</b>: повільна перевірка при кожному коміті дратує, і її починають обходити. Важкі перевірки (повний набір тестів) відкладайте на pre-push чи CI, а в pre-commit залишайте легкі, що зачіпають лише змінені файли (<code>git diff --cached --name-only</code>). І завжди виводьте зрозуміле повідомлення, чому коміт відхилено та як виправити.",
    ],
    code: [
      sh`#!/usr/bin/env bash
# pre-commit: блокуємо коміт зі словом TODO у проіндексованих змінах
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
cat > .git/hooks/pre-commit <<'HOOK'
#!/bin/sh
if git diff --cached | grep -q '^+.*TODO'; then
  echo "pre-commit: знайдено TODO, виправте перед комітом"
  exit 1
fi
HOOK
chmod +x .git/hooks/pre-commit
echo "готовий код" > a.txt && git add a.txt
git commit -q -m "Чистий коміт"
git log --format=%s
echo "TODO: дописати" > b.txt && git add b.txt
git commit -q -m "З TODO" || echo "коміт відхилено"
git log --format=%s | wc -l`,
      sh`#!/usr/bin/env bash
# commit-msg: вимагаємо тип у темі коміту
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
cat > .git/hooks/commit-msg <<'HOOK'
#!/bin/sh
if ! head -1 "$1" | grep -Eq '^(feat|fix|docs|chore): .+'; then
  echo "commit-msg: тема має починатись із feat:, fix:, docs: або chore:"
  exit 1
fi
HOOK
chmod +x .git/hooks/commit-msg
echo 1 > f.txt && git add f.txt
git commit -q -m "правки" 2> /dev/null || echo "відхилено"
git commit -q -m "feat: додай f.txt"
git log --format=%s`,
      sh`#!/usr/bin/env bash
# Спільні хуки в репозиторії: core.hooksPath і обхід через --no-verify
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
mkdir .githooks
printf '#!/bin/sh\necho "перевірка не пройдена"\nexit 1\n' > .githooks/pre-commit
chmod +x .githooks/pre-commit
git config core.hooksPath .githooks
echo 1 > f.txt && git add f.txt
git commit -q -m "Спроба" > /dev/null 2>&1 || echo "хук спрацював"
git commit -q --no-verify -m "Екстрений коміт"
git log --format=%s`,
      sh`#!/usr/bin/env bash
# аварія: хук без прав на виконання ігнорується, а з кодом 1 блокує коміт (код 1)
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
printf '#!/bin/sh\necho "заборонено"\nexit 1\n' > .git/hooks/pre-commit
chmod +x .git/hooks/pre-commit
echo 1 > f.txt && git add f.txt
git commit -q -m "Спроба"`,
    ],
    note: "Хуки в .git/hooks запускаються Git у певні моменти: ненульовий код pre-commit чи commit-msg скасовує коміт. Хуки не клонуються, тому ділитись ними допомагає core.hooksPath, а обійти їх можна --no-verify, тож справжні гарантії дає сервер.",
    work: "Pre-commit запускає лінтер і форматування, commit-msg вимагає Conventional Commits, pre-push прогнозує тести. Командні інструменти на кшталт Husky і pre-commit встановлюють їх одним кроком, а CI дублює перевірки на сервері.",
    tasks: [
      "Що відбувається, якщо pre-commit завершується з ненульовим кодом, і як передати такі хуки колегам?",
      "Чим відрізняється pre-commit від commit-msg і чому хуки на клієнті не дають повної гарантії?",
    ],
  },
  {
    t: "Проєкт: командна робота з гілками",
    ch: "Робочі процеси, хуки й проєкти",
    easy: "Час скласти все докупи. Двоє розробників, спільний сервер із захищеною main, власні гілки, злиття й один конфлікт, який треба вирішити. Це мініатюра реальної командної роботи, яку ви тепер зможете повторити на будь-якому проєкті.",
    p: [
      "У цьому уроці ми проходимо типову командну історію від початку до кінця. Є спільний сервер (для навчання це «голий» репозиторій у тимчасовій папці) і двоє розробників: Олена й Богдан, кожен зі своїм клоном. Основна гілка <code>main</code> на сервері захищена: прямий push туди заборонений, зливати можна лише «через запит», як на справжній платформі.",
      "Захист на сервері реалізує хук <code>pre-receive</code> у «голому» репозиторії. Він отримує на вхід рядки «старий хеш, новий хеш, ім'я посилання» для кожного оновлення. Якщо оновлюється <code>refs/heads/main</code>, а це не створення гілки, хук друкує повідомлення й завершується з кодом 1, і сервер відхиляє весь push. Для імітації «злиття запиту платформою» ми дозволяємо push у main, коли виставлена змінна <code>PLATFORM=1</code>.",
      "Далі працюємо за схемою GitHub Flow. Олена створює гілку <code>feature/search</code>, додає файл і відправляє її; Богдан паралельно створює <code>feature/help</code> і змінює той самий файл <code>README.md</code>, що й Олена. Обидві спроби прямого push у main відхиляються, а запити «зливаються» по черзі: спершу Олена, потім Богдан, і тут з'являється конфлікт, адже їхні правки зачіпають один рядок.",
      "Богдан вирішує конфлікт так, як роблять перед злиттям запиту: оновлює свою гілку відносно свіжого main (<code>git fetch</code>, <code>git rebase origin/main</code>), розв'язує конфлікт у <code>README.md</code>, продовжує rebase й відправляє переписану гілку через <code>--force-with-lease</code>. Це саме той випадок, де переписування історії доречне: гілка особиста й ще не злита, а повертається вона до сервера безпечно.",
      "Після цього запит Богдана зливається простим перемотуванням (чи merge-комітом, залежно від політики), main отримує обидві функції, а гілки видаляються. На кожному кроці корисно дивитись на <code>git log --graph --oneline --all</code> і розуміти, як змінюється картина, а не лише виконувати команди. Саме візуальна уява про стан репозиторію відрізняє впевненого користувача.",
      "Зверніть увагу на дисципліну: Богдан не форсує push у main, не пише <code>--force</code>, не виправляє чужі коміти. Усі зміни йдуть через гілки, перед злиттям гілка актуалізується, конфлікти розв'язуються на боці автора, а спільна історія лишається чесною. Жодна з цих дій не потребує складних команд, лише правильного порядку й розуміння, що відбувається.",
      "Спробуйте повторити сценарій на власному комп'ютері з двома папками-клонами, а потім змінити роль: нехай конфлікт розв'язує Олена, або нехай запити зливаються з merge-комітами. Чим частіше ви програєте такі ситуації в безпечному середовищі, тим спокійніше поводитиметесь у справжній команді, де цінують не швидкість команд, а передбачуваність дій.",
    ],
    code: [
      sh`#!/usr/bin/env bash
# Сервер із захищеною main: прямий push відхиляється, «платформа» зливає з PLATFORM=1
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
cat > "$srv/origin.git/hooks/pre-receive" <<'HOOK'
#!/bin/sh
zero=0000000000000000000000000000000000000000
while read old new ref; do
  if [ "$ref" = "refs/heads/main" ] && [ "$old" != "$zero" ] && [ -z "$PLATFORM" ]; then
    echo "main захищена: відкрийте pull request" >&2
    exit 1
  fi
done
HOOK
chmod +x "$srv/origin.git/hooks/pre-receive"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
echo "# Проєкт" > README.md && git add README.md && git commit -q -m "Основа"
git push -q -u origin main
echo "прямий push" >> README.md && git commit -q -am "Прямо в main"
git push -q origin main 2> /dev/null || echo "прямий push відхилено"
git reset -q --hard HEAD~1
git switch -q -c feature/search
echo "пошук" > search.txt && git add search.txt && git commit -q -m "Додай пошук"
git push -q -u origin feature/search && echo "гілку прийнято"`,
      sh`#!/usr/bin/env bash
# Двоє змінили один рядок README.md: Богдан розв'язує конфлікт через rebase
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
echo "# Проєкт" > README.md && git add README.md && git commit -q -m "Основа"
git push -q -u origin main
git clone -q "$srv/origin.git" "$work/bohdan"
git -C "$work/bohdan" config user.name "Богдан"
git -C "$work/bohdan" config user.email "bohdan@example.com"
git switch -q -c feature/search
echo "# Проєкт: пошук" > README.md && git commit -q -am "README: пошук"
git push -q -u origin feature/search
git switch -q main && git merge -q --ff-only feature/search && git push -q origin main
cd "$work/bohdan"
git switch -q -c feature/help
echo "# Проєкт: довідка" > README.md && git commit -q -am "README: довідка"
git fetch -q
git rebase origin/main > /dev/null 2>&1 || true
git status --short
printf '# Проєкт: пошук і довідка\n' > README.md
git add README.md
GIT_EDITOR=true git rebase --continue > /dev/null 2>&1
git log --format=%s`,
      sh`#!/usr/bin/env bash
# Підсумкова історія командної роботи: граф і хто що зробив
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature/search
echo 2 > a.txt && git add a.txt && git commit -q -m "Додай пошук"
git switch -q main
git merge -q --no-ff -m "Злий feature/search" feature/search
git -c user.name="Богдан" -c user.email="bohdan@example.com" switch -q -c feature/help
echo 3 > b.txt && git add b.txt
git -c user.name="Богдан" -c user.email="bohdan@example.com" commit -q -m "Додай довідку"
git switch -q main
git merge -q --no-ff -m "Злий feature/help" feature/help
git log --graph --format=%s
git shortlog -sn | awk '{print $1, $2}'`,
      sh`#!/usr/bin/env bash
# аварія: push у захищену main відхилено хуком сервера (код 1)
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
cat > "$srv/origin.git/hooks/pre-receive" <<'HOOK'
#!/bin/sh
zero=0000000000000000000000000000000000000000
while read old new ref; do
  if [ "$ref" = "refs/heads/main" ] && [ "$old" != "$zero" ]; then
    echo "main захищена" >&2
    exit 1
  fi
done
HOOK
chmod +x "$srv/origin.git/hooks/pre-receive"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
echo 2 >> f.txt && git commit -q -am "Прямо в main"
git push origin main`,
    ],
    note: "У командному проєкті main захищена на сервері, робота йде в гілках, а перед злиттям запит актуалізують через rebase origin/main і розв'язують конфлікти на своєму боці. Переписану особисту гілку відправляють через --force-with-lease.",
    work: "Так виглядає звичайний день у команді: гілка завдання, push, pull request, рев'ю, оновлення відносно main, розв'язання конфліктів, злиття. Серверні хуки та правила платформи роблять цей порядок обов'язковим, а не добровільним.",
    tasks: [
      "Як серверний хук pre-receive може захистити main і як виглядає push, що його порушує?",
      "Чому Богдан оновлює свою гілку через rebase origin/main перед злиттям і чим відправляє її після цього?",
    ],
  },
  {
    t: "Сценарій: врятувати зламаний main",
    ch: "Робочі процеси, хуки й проєкти",
    easy: "Найстрашніше повідомлення в командному чаті: «main зламана». Не панікуємо: знайдемо коміт-винуватця, безпечно скасуємо його без переписування історії та випустимо виправлення. Усе це ви вже вмієте, залишилось скласти в одну схему.",
    p: [
      "Припустимо, у main потрапив коміт, після якого збірка падає, а колеги не можуть працювати. Головна мета — <b>якнайшвидше відновити робочий стан</b>, а не розбиратись, хто винен. Тому порядок такий: зафіксувати проблему, знайти коміт, скасувати його безпечним способом, повідомити команду й лише потім розбиратись із причинами та виправляти по-справжньому в окремій гілці.",
      "<b>Крок 1: знайти винуватця.</b> Якщо коміт очевидний (останній), цей крок пропускаємо. Якщо між останнім робочим станом і сьогодні багато комітів, застосовуємо <code>git bisect</code>, а краще <code>git bisect run</code> із тестом: <code>git bisect start HEAD ОСТАННІЙ_РОБОЧИЙ</code>, потім <code>git bisect run ./тест.sh</code>. За хвилину Git назве перший поганий коміт. Не забудьте <code>git bisect reset</code>.",
      "<b>Крок 2: скасувати безпечно.</b> Оскільки main спільна, історію не переписуємо: <code>git revert ХЕШ</code> (для merge-коміту <code>-m 1</code>) створює новий коміт зі зворотними змінами. Перевірте, що збірка знову працює, і відправте коміт у main звичайним push (або через швидкий pull request з виправленням). Колеги просто зроблять <code>git pull</code> і продовжать роботу.",
      "<b>Крок 3: повідомити.</b> Напишіть у командний канал, що сталось, який коміт скасовано, що слід зробити (pull) і що початкову зміну повернуть пізніше після виправлення. Прозорість економить час: люди не шукатимуть причину самі й не робитимуть зайвих дій. Якщо є користувачі виробництва, окремо оцініть, чи не потрапив зламаний код у реліз.",
      "<b>Крок 4: випустити виправлення.</b> Якщо зламаний код встиг потрапити в реліз, потрібен hotfix: створіть гілку від тегу останнього робочого релізу (<code>git switch -c hotfix/1.0.1 v1.0.0</code>), перенесіть виправлення (<code>cherry-pick</code> або revert), протестуйте, злийте й позначте тегом <code>v1.0.1</code>. Тег фіксує, що саме пішло користувачам, і дозволяє відтворити цей стан у майбутньому.",
      "<b>Крок 5: виправити по-справжньому.</b> Автор оригінальної зміни створює нову гілку, відновлює скасований коміт (<code>git revert</code> того revert-коміту або cherry-pick оригіналу), виправляє помилку, додає тест, який би її ловив, і відкриває запит. Так проблема не повториться. У пост-мортемі обговоріть, чому перевірки не зупинили коміт, і додайте відсутню: це приносить користі більше за пошук винного.",
      "Цей сценарій показує, як поєднуються інструменти курсу: bisect знаходить, revert скасовує без шкоди, теги й гілки фіксують випуск, cherry-pick переносить виправлення, а історія лишається чесною. Чим краще історія розкладена на атомарні коміти (урок про Conventional Commits), тим швидше й безпечніше проходять усі кроки.",
    ],
    code: [
      sh`#!/usr/bin/env bash
# Крок 1: bisect run знаходить коміт, що зламав main
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo "робочий" > app.txt && git add app.txt && git commit -q -m "Реліз 1.0"
git tag v1.0.0
for i in 1 2 3; do echo "ok $i" >> app.txt; git commit -q -am "feat: функція $i"; done
echo "BROKEN" >> app.txt && git commit -q -am "feat: зламана функція"
echo "ok 5" >> app.txt && git commit -q -am "feat: функція 5"
git bisect start HEAD v1.0.0 > /dev/null
git bisect run sh -c '! grep -q BROKEN app.txt' > /dev/null
git log -1 --format=%s refs/bisect/bad
git bisect reset > /dev/null 2>&1`,
      sh`#!/usr/bin/env bash
# Крок 2: безпечне скасування на спільній main і push
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
echo "робочий" > app.txt && git add app.txt && git commit -q -m "Реліз 1.0"
echo "BROKEN" >> app.txt && git commit -q -am "feat: зламана функція"
git push -q -u origin main
git revert --no-edit HEAD > /dev/null
git push -q origin main
git --git-dir="$srv/origin.git" log --format=%s main
grep -c BROKEN app.txt || true`,
      sh`#!/usr/bin/env bash
# Крок 4: hotfix від тегу останнього робочого релізу
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo "1.0" > VERSION && git add VERSION && git commit -q -m "Реліз 1.0.0"
git tag -a v1.0.0 -m "Реліз 1.0.0"
echo "нова функція" > feat.txt && git add feat.txt && git commit -q -m "feat: нова функція"
echo "виправлення" > fix.txt && git add fix.txt && git commit -q -m "fix: критична помилка"
fix=$(git rev-parse HEAD)
git switch -q -c hotfix/1.0.1 v1.0.0
git cherry-pick -x "$fix" > /dev/null
echo "1.0.1" > VERSION && git commit -q -am "Версія 1.0.1"
git tag -a v1.0.1 -m "Реліз 1.0.1"
git ls-tree --name-only HEAD
git describe --tags`,
      sh`#!/usr/bin/env bash
# аварія: revert конфліктує, бо пізніші коміти змінили ті самі рядки (код 1)
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo "версія A" > f.txt && git add f.txt && git commit -q -m "Основа"
echo "версія B" > f.txt && git commit -q -am "Хибна зміна"
bad=$(git rev-parse HEAD)
echo "версія C" > f.txt && git commit -q -am "Пізніша зміна"
git revert --no-edit "$bad"`,
    ],
    note: "Зламана main: знайти коміт (bisect run), скасувати без переписування історії (revert), повідомити команду, випустити hotfix від тега, а потім виправити по-справжньому в гілці з тестом. Спершу відновлюємо роботу, а винних не шукаємо.",
    work: "У реальних інцидентах найцінніше — швидко повернути працездатний стан, не панікуючи. Відпрацьована послідовність bisect, revert, hotfix і тег економить години, а пост-мортем додає перевірку, що не пропустить таку помилку знову.",
    tasks: [
      "Чому на спільній main для скасування хибного коміту використовують revert, а не reset?",
      "Як знайти коміт, що зламав збірку, і як випустити hotfix від тега останнього робочого релізу?",
    ],
  },
  {
    t: "Підмодулі: git submodule",
    ch: "Робочі процеси, хуки й проєкти",
    adv: true,
    easy: "Іноді в проєкті потрібен чужий або спільний код, що живе у власному репозиторії. Підмодуль вбудовує його як теку з посиланням на конкретний коміт: ваш проєкт точно знає, яка версія залежності йому потрібна.",
    p: [
      "Підмодуль (submodule) — це репозиторій усередині репозиторію. Основний проєкт зберігає не файли залежності, а лише <b>посилання на конкретний коміт</b> зовнішнього репозиторію та його адресу. Так бібліотека, спільні налаштування чи інструменти лишаються окремими проєктами зі своєю історією, а ви фіксуєте точну версію, яка працює з вашим кодом.",
      "Додає підмодуль <code>git submodule add АДРЕСА шлях</code>. Команда клонує репозиторій у вказану теку, створює файл <code>.gitmodules</code> (список підмодулів: шлях і адреса) та індексує посилання на коміт. Закоміть обидві зміни, і колеги побачать підмодуль. У <code>git status</code> ця тека виглядає як один «файл» — вказівник на коміт, а не набір файлів.",
      "Клонування проєкту з підмодулями має нюанс: звичайний <code>git clone</code> створює порожні теки. Щоб одразу завантажити їх, додайте <code>--recurse-submodules</code>, а в уже склонованому проєкті виконайте <code>git submodule update --init --recursive</code>. Забутий <code>--init</code> — одна з найчастіших причин «чому тека порожня». Подивитись стан допоможе <code>git submodule status</code>: перед хешем стоїть мінус, якщо підмодуль не ініціалізовано, і плюс, якщо він на іншому коміті, ніж записано.",
      "Оновлення залежності відбувається у два кроки. Спершу підмодуль оновлюють усередині (<code>git -C шлях pull</code> або <code>git submodule update --remote</code>, що підтягує останній коміт відстежуваної гілки). Потім у <b>основному</b> проєкті коммітять зміну вказівника: у <code>git status</code> з'являється «modified: шлях (new commits)». Лише після цього колеги отримають нову версію залежності.",
      "Сучасний Git за замовчуванням забороняє локальні (file) шляхи для підмодулів з міркувань безпеки. Для навчальних прикладів з локальними «серверами» додають <code>-c protocol.file.allow=always</code> до команд clone, submodule add і update. На справжніх серверах за https чи ssh цього не потрібно, і цей прапорець не слід вмикати у власній конфігурації без потреби.",
      "Підмодулі дають точність, але мають ціну: складніший процес (дві історії, два коміти для однієї зміни, нагадування про <code>--recurse-submodules</code> у кожній команді pull), і легко забути відправити зміни підмодуля перед відправленням основного проєкту. Тому для залежностей зазвичай простіше використовувати менеджери пакетів (npm, pip, cargo), а підмодулі лишають для вбудованого спільного коду.",
      "Альтернативи: <b>git subtree</b> вбудовує чужу історію в ваш репозиторій як звичайну теку без окремого .gitmodules, а менеджери пакетів керують версіями поза Git. Вибір залежить від того, чи хочете ви змінювати чужий код разом із проєктом (підмодуль чи subtree) або лише споживати його (пакет). Для більшості додатків найкращий вибір — пакетний менеджер.",
    ],
    code: [
      sh`#!/usr/bin/env bash
# Додати підмодуль: .gitmodules і вказівник у індексі
base=$(mktemp -d)
git init -q --bare -b main "$base/lib.git"
seed=$(mktemp -d)
git clone -q "$base/lib.git" "$seed/s" 2> /dev/null
git -C "$seed/s" config user.name "Автор"
git -C "$seed/s" config user.email "author@example.com"
echo "бібліотека" > "$seed/s/lib.txt"
git -C "$seed/s" add lib.txt && git -C "$seed/s" commit -q -m "Версія 1 бібліотеки"
git -C "$seed/s" push -q origin main
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
git -c protocol.file.allow=always submodule add -q "$base/lib.git" libs/tool
git status --short
cat .gitmodules | grep -c 'path = libs/tool'
git commit -q -m "Додай підмодуль libs/tool"
ls libs/tool`,
      sh`#!/usr/bin/env bash
# Клон без --recurse-submodules лишає теку порожньою
base=$(mktemp -d)
git init -q --bare -b main "$base/lib.git"
seed=$(mktemp -d)
git clone -q "$base/lib.git" "$seed/s" 2> /dev/null
git -C "$seed/s" config user.name "Автор"
git -C "$seed/s" config user.email "author@example.com"
echo "бібліотека" > "$seed/s/lib.txt"
git -C "$seed/s" add lib.txt && git -C "$seed/s" commit -q -m "Версія 1 бібліотеки"
git -C "$seed/s" push -q origin main
git init -q --bare -b main "$base/app.git"
work=$(mktemp -d)
git clone -q "$base/app.git" "$work/app" 2> /dev/null
cd "$work/app"
git config user.name "Олена"
git config user.email "olena@example.com"
git -c protocol.file.allow=always submodule add -q "$base/lib.git" libs/tool
git commit -q -m "Додай підмодуль"
git push -q -u origin main
git clone -q "$base/app.git" "$work/plain"
ls "$work/plain/libs/tool" | wc -l
git -c protocol.file.allow=always clone -q --recurse-submodules "$base/app.git" "$work/full"
ls "$work/full/libs/tool"`,
      sh`#!/usr/bin/env bash
# Оновити підмодуль до нового коміту й зафіксувати вказівник
base=$(mktemp -d)
git init -q --bare -b main "$base/lib.git"
seed=$(mktemp -d)
git clone -q "$base/lib.git" "$seed/s" 2> /dev/null
git -C "$seed/s" config user.name "Автор"
git -C "$seed/s" config user.email "author@example.com"
echo v1 > "$seed/s/lib.txt"
git -C "$seed/s" add lib.txt && git -C "$seed/s" commit -q -m "Версія 1"
git -C "$seed/s" push -q origin main
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
git -c protocol.file.allow=always submodule add -q "$base/lib.git" libs/tool
git commit -q -m "Додай підмодуль"
echo v2 > "$seed/s/lib.txt"
git -C "$seed/s" commit -q -am "Версія 2"
git -C "$seed/s" push -q origin main
git -c protocol.file.allow=always submodule update --remote -q
git status --short
git commit -q -am "Онови libs/tool до версії 2"
cat libs/tool/lib.txt`,
      sh`#!/usr/bin/env bash
# аварія: локальний шлях заборонений за замовчуванням, submodule add завершується кодом 128
base=$(mktemp -d)
git init -q --bare -b main "$base/lib.git"
seed=$(mktemp -d)
git clone -q "$base/lib.git" "$seed/s" 2> /dev/null
git -C "$seed/s" config user.name "Автор"
git -C "$seed/s" config user.email "author@example.com"
echo v1 > "$seed/s/lib.txt"
git -C "$seed/s" add lib.txt && git -C "$seed/s" commit -q -m "Версія 1"
git -C "$seed/s" push -q origin main
work=$(mktemp -d)
cd "$work"
git init -q -b main
git submodule add "$base/lib.git" libs/tool`,
    ],
    note: "Підмодуль — репозиторій у репозиторії: основний проєкт зберігає адресу в .gitmodules і вказівник на конкретний коміт. Клонувати треба з --recurse-submodules, а оновлення підмодуля фіксують окремим комітом в основному проєкті.",
    work: "Підмодулі використовують для вбудованого спільного коду, шаблонів і сторонніх інструментів, версію яких треба зафіксувати точно. Для звичайних залежностей простіше пакетні менеджери, а забута ініціалізація підмодулів — типова причина порожніх тек після клонування.",
    tasks: [
      "Що зберігає основний проєкт про підмодуль і чому після звичайного clone тека порожня?",
      "Які два кроки потрібні, щоб оновити підмодуль до нової версії й передати це колегам?",
    ],
  },
  {
    t: "Проєкт: випуск версії й підсумок курсу",
    ch: "Робочі процеси, хуки й проєкти",
    adv: true,
    easy: "Останній практичний крок: випустити версію. Зібрати журнал змін з історії, поставити тег, створити архів для користувачів і подивитись, хто що зробив. Це логічний підсумок усього, що ви навчились у цьому курсі.",
    p: [
      "Випуск версії — це фіксація моменту історії, готового до користувачів. Він складається з кількох передбачуваних кроків. Спершу переконайтесь, що main чиста й усі перевірки пройдені. Потім визначте номер версії за семантичним версіонуванням: нова несумісна зміна дає мажорну, нова функція мінорну, виправлення патч-версію. Якщо історія написана за Conventional Commits, номер можна вивести з типів комітів від попереднього релізу.",
      "Далі формуємо <b>журнал змін</b> (changelog). Знаходимо попередній тег (<code>git describe --tags --abbrev=0</code>) і збираємо теми комітів після нього: <code>git log v1.0.0..HEAD --format=%s</code>. Групуємо за типами (<code>--grep='^feat'</code>, <code>--grep='^fix'</code>), записуємо у <code>CHANGELOG.md</code> і комітимо. Автоматичні інструменти роблять це самі, але розуміння механіки дає змогу налаштувати процес під власний проєкт.",
      "Після цього ставимо тег: <code>git tag -a v1.1.0 -m \"Реліз 1.1.0\"</code>, і відправляємо його на сервер: <code>git push origin v1.1.0</code> (або <code>--follow-tags</code>). Сервіси на кшталт GitHub створюють на основі тега сторінку релізу, а CI збирає й публікує пакети. Тег незмінний: якщо помилились, випускайте наступний патч, а не пересувайте старий.",
      "Для передачі коду користувачам без історії служить <code>git archive</code>. Команда <code>git archive --format=tar --prefix=проєкт-1.1.0/ -o проєкт-1.1.0.tar v1.1.0</code> пакує знімок коміту (чи тега) в архів із вибраним префіксом папки. До архіву потрапляють лише відстежувані файли, без папки <code>.git</code> і ігнорованих файлів, тому результат чистий. Файли можна виключити атрибутом <code>export-ignore</code> у <code>.gitattributes</code>.",
      "Корисна статистика: <code>git shortlog -sn</code> показує, скільки комітів зробив кожен автор, а <code>git log --since='1 month ago' --oneline | wc -l</code> рахує активність за період. <code>git describe --tags</code> дає версію для збірки, <code>git diff v1.0.0 v1.1.0 --stat</code> зводить обсяг змін між релізами. Ці дрібниці роблять процес прозорим і дозволяють коротко відповісти «що нового в цьому релізі».",
      "Оглянемо пройдений шлях. Ви навчились створювати репозиторій і коміти, читати історію, керувати індексом і .gitignore, працювати з гілками й конфліктами, обмінюватись з віддаленими репозиторіями, скасовувати й відновлювати, користуватись stash, тегами, cherry-pick, bisect і rebase, а також організовувати командну роботу з хуками та релізами. Кожен елемент спирається на ті самі прості ідеї: знімки, вказівники й граф.",
      "Куди рухатись далі? Практикуйтесь на реальних проєктах: ведіть у Git навіть особисті нотатки й навчальні задачі, відкривайте pull request-и в open source, розбирайте чужу історію через log та blame. Читайте офіційну книгу Pro Git: вона безкоштовна й розкриває деталі, які ми лише торкнулися. Найголовніше, не бійтесь експериментувати: у вас є reflog, гілки й тестові репозиторії, а отже, помилка в Git завжди виправна.",
    ],
    code: [
      sh`#!/usr/bin/env bash
# Журнал змін між тегами й тег нового релізу
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "feat: початкова версія"
git tag -a v1.0.0 -m "Реліз 1.0.0"
for m in "feat: додай пошук" "fix: виправ округлення" "docs: опиши запуск" "feat: додай експорт"; do
  echo "$m" >> f.txt; git commit -q -am "$m"
done
prev=$(git describe --tags --abbrev=0)
{
  echo "## 1.1.0"
  echo "### Нові можливості"
  git log "$prev"..HEAD --reverse --grep='^feat' --format='- %s'
  echo "### Виправлення"
  git log "$prev"..HEAD --reverse --grep='^fix' --format='- %s'
} > CHANGELOG.md
git add CHANGELOG.md && git commit -q -m "docs: журнал змін 1.1.0"
git tag -a v1.1.0 -m "Реліз 1.1.0"
cat CHANGELOG.md
git describe --tags`,
      sh`#!/usr/bin/env bash
# Архів релізу: лише відстежувані файли, без .git
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo "*.log" > .gitignore
echo 1 > app.txt && echo 2 > readme.txt && echo "лог" > run.log
git add . && git commit -q -m "Реліз"
git tag -a v1.0.0 -m "Реліз 1.0.0"
git archive --format=tar --prefix=проєкт-1.0.0/ -o "$work/проєкт-1.0.0.tar" v1.0.0
tar -tf "$work/проєкт-1.0.0.tar" | sed 's#^проєкт-1.0.0/##' | grep -v '^$' | sort`,
      sh`#!/usr/bin/env bash
# Статистика: внески авторів і обсяг змін між релізами
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > a.txt && git add a.txt && git commit -q -m "Перший"
git tag v1.0.0
echo 2 > b.txt && git add b.txt && git commit -q -m "Другий"
git -c user.name="Богдан" -c user.email="bohdan@example.com" commit -q --allow-empty -m "Третій"
git shortlog -sn | awk '{print $1, $2}'
git diff v1.0.0 HEAD --stat | tail -1 | sed 's/^ *//'`,
      sh`#!/usr/bin/env bash
# аварія: архів неіснуючого тега, код 128
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Реліз"
git archive --format=tar v9.9.9 > /dev/null`,
    ],
    note: "Випуск: визначити версію, зібрати CHANGELOG з комітів після попереднього тега, поставити анотований тег, відправити його й зробити архів через git archive. Статистику дають git shortlog -sn та git diff між тегами.",
    work: "Релізний процес у проєктах автоматизовано, але за ним стоять ті самі команди: log між тегами, tag -a, archive, shortlog. Знаючи їх, ви розумієте, що роблять інструменти, і можете налаштувати процес під власну команду.",
    tasks: [
      "Із яких кроків складається випуск версії й чому теги не слід пересувати?",
      "Що потрапляє в архів git archive і як отримати журнал змін між двома релізами?",
    ],
  },
];
