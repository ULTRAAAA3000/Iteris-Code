import { sh } from "../bash/sh.js";

export const LESSONS_05 = [
  {
    t: "Що таке remote і origin",
    ch: "Віддалені репозиторії",
    easy: "Remote — це записна книжка адрес: ім'я та посилання на інший репозиторій, з яким ви обмінюєтесь комітами. Найчастіше він один, і його ім'я origin. Мережа тут необов'язкова: адресою може бути навіть сусідня папка.",
    p: [
      "До цього моменту ми працювали з одним репозиторієм на власному комп'ютері. Але розробка командна: код має лежати в спільному місці, звідки його забирають усі. Таке місце називається <b>віддаленим репозиторієм</b> (remote). Він може бути на GitHub, GitLab, власному сервері або навіть в іншій папці вашого диска: для Git це лише адреса, за якою лежить ще один репозиторій.",
      "Кожен віддалений репозиторій у вашому проєкті має коротке <b>ім'я</b>, і саме його ви пишете в командах. За традицією основний називають <code>origin</code>: так Git автоматично називає той, з якого ви клонували проєкт. Ім'я лише зручна позначка, за якою ховається адреса (URL). Налаштування зберігаються в <code>.git/config</code> у розділі <code>[remote \"origin\"]</code> і читаються через <code>git config --get remote.origin.url</code>.",
      "Команда <code>git remote -v</code> виводить усі налаштовані віддалені репозиторії з адресами для отримання (fetch) і відправлення (push). Додати новий можна так: <code>git remote add ім'я адреса</code>. Це єдине, що потрібно, щоб підключити локальний проєкт до сервера: Git нічого не завантажує й не відправляє, а лише записує адресу.",
      "Ще одне ключове поняття — <b>віддалені відстежувані гілки</b> (remote-tracking branches), наприклад <code>origin/main</code>. Це ваша локальна <i>копія-знімок</i> того, де була гілка main на сервері під час останнього спілкування. Вона лише для читання: ви не можете в неї комітити, її оновлює тільки Git під час <code>fetch</code>, <code>pull</code> і <code>push</code>. Із нею порівнюють власну гілку, щоб побачити, хто попереду.",
      "Важливо розуміти, що Git <b>розподілений</b>: з сервером ви спілкуєтесь лише тоді, коли самі про це просите. Ваші коміти, гілки й історія працюють без мережі. Сервер не «знає» про вашу роботу, доки ви її не відправите, а ви не знаєте про чужу, доки не отримаєте. Тому <code>origin/main</code> може бути застарілою, і це нормально: вона показує стан на момент останнього обміну.",
      "Адреси бувають різних видів: HTTPS (<code>https://github.com/user/repo.git</code>), SSH (<code>git@github.com:user/repo.git</code>) і локальні шляхи (<code>/srv/git/repo.git</code> чи <code>file:///srv/git/repo.git</code>). Для навчання й тестів ми використовуємо локальні шляхи: «сервером» стає звичайна папка, яку створює <code>git init --bare</code> (про такі «голі» репозиторії поговоримо нижче). Усі команди працюють однаково, тож висновки переносяться на справжній сервер.",
      "Підсумуємо словник: remote — іменована адреса, origin — його типове ім'я, origin/main — локальний знімок гілки на сервері. Три команди керують обміном: <code>fetch</code> отримує, <code>pull</code> отримує й зливає, <code>push</code> відправляє. Усі вони розглянуті в цій главі, а зараз запам'ятайте, що без налаштованого remote відправляти нікуди.",
    ],
    code: [
      sh`#!/usr/bin/env bash
# «Сервер» — звичайна папка з голим репозиторієм; remote — лише адреса
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
cd "$work"
git init -q -b main
git remote add origin "$srv/origin.git"
git remote
git config --get remote.origin.url | grep -c 'origin.git'`,
      sh`#!/usr/bin/env bash
# Перший push і віддалена відстежувана гілка origin/main
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
git remote add origin "$srv/origin.git"
echo 1 > f.txt && git add f.txt && git commit -q -m "Перший"
git push -q -u origin main
git branch -r
git log --format=%s origin/main`,
      sh`#!/usr/bin/env bash
# remote -v показує адреси для fetch і push
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
cd "$work"
git init -q -b main
git remote add origin "$srv/origin.git"
git remote -v | awk '{print $1, $3}'`,
      sh`#!/usr/bin/env bash
# аварія: без налаштованого remote відправляти нікуди, код 128
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Перший"
git push`,
    ],
    note: "Remote — це ім'я й адреса іншого репозиторію, origin — типове ім'я основного. origin/main — локальний знімок гілки на сервері, що оновлюється лише під час обміну. Адресою може бути й локальна папка.",
    work: "Кожен новий проєкт починається з підключення remote або клонування, а діагностика «чому не відправляється» часто зводиться до git remote -v. Розуміння, що origin/main може застаріти, пояснює багато дивних статусів.",
    tasks: [
      "Що таке remote і чим origin/main відрізняється від локальної гілки main?",
      "Чому Git не знає про чужі коміти, доки ви не виконаєте fetch чи pull?",
    ],
  },
  {
    t: "git clone і git remote",
    ch: "Віддалені репозиторії",
    easy: "Клонування — це отримання повної копії чужого репозиторію разом з усією історією й готовим підключенням до оригіналу. Команда remote потім дозволяє керувати цими підключеннями: дивитись, перейменовувати, міняти адреси.",
    p: [
      "Найчастіший початок роботи над існуючим проєктом — <code>git clone адреса</code>. Команда створює нову папку з назвою репозиторію, завантажує <b>всю історію</b> з усіма гілками, налаштовує remote <code>origin</code> на цю адресу й розгортає у робочій папці основну гілку. Другим аргументом можна задати ім'я папки: <code>git clone адреса мій-проєкт</code>.",
      "Після клонування ви маєте повноцінний репозиторій: можна дивитись історію, створювати гілки, комітити, і все це без мережі. Гілка <code>main</code> уже налаштована відстежувати <code>origin/main</code>, тож <code>git pull</code> і <code>git push</code> працюють без додаткових параметрів. Інші гілки сервера доступні як <code>origin/назва</code>; перемкнувшись на них за назвою, ви отримаєте локальну копію автоматично.",
      "Корисні параметри клонування. <code>-b гілка</code> вибирає, яку гілку розгорнути одразу. <code>--depth 1</code> створює <b>поверхневий</b> (shallow) клон лише з останнім комітом: швидко, коли історія величезна, а потрібен лише код (для локальних шляхів у такому разі застосовують URL з <code>file://</code>). Параметр <code>--bare</code> створює «голий» клон без робочої папки: так виглядають сервери.",
      "Помилки клонування зазвичай прості: неправильна адреса, відсутність доступу, відсутність мережі. Git чесно повідомляє «repository not found» або «does not appear to be a git repository» і завершується з кодом 128. Якщо клонуєте порожній репозиторій, Git попередить, що це порожній репозиторій: нічого страшного, потім просто зробіть перший коміт і відправте його.",
      "Керувати підключеннями допомагає сімейство <code>git remote</code>. <code>git remote add</code> додає адресу, <code>git remote rename старе нове</code> змінює ім'я (разом із відстежуваними гілками), <code>git remote remove ім'я</code> прибирає, <code>git remote set-url ім'я адреса</code> змінює адресу (корисно при переході з HTTPS на SSH), а <code>git remote get-url ім'я</code> друкує поточну. Усе це лише правки в <code>.git/config</code>.",
      "Команда <code>git remote show origin</code> звертається до сервера й виводить докладний звіт: яка там головна гілка, які гілки відстежуються, які локальні гілки відстають чи випереджають. Вона потребує зв'язку з сервером, на відміну від <code>git remote -v</code>, яка лише читає локальні налаштування. Для швидкого діагностування «що налаштовано» достатньо другої.",
      "Не плутайте клон і копіювання папки. Скопійована папка теж має історію, але вона не підключена до сервера, поки ви не додасте remote. Клон — це точна копія з готовим підключенням і з відстежуваними гілками. Тому для проєкту, що вже живе на сервері, завжди починайте з <code>git clone</code>, а не з копіювання файлів.",
    ],
    code: [
      sh`#!/usr/bin/env bash
# Клонування: remote origin налаштовується автоматично
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
seed=$(mktemp -d)
git clone -q "$srv/origin.git" "$seed/seed" 2> /dev/null
cd "$seed/seed"
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Перший"
git push -q origin main
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/проєкт"
cd "$work/проєкт"
git remote
git log --format=%s
git branch -vv | awk '{print $1, $2}'`,
      sh`#!/usr/bin/env bash
# Поверхневий клон лише з останнім комітом (для локального шляху потрібен file://)
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
seed=$(mktemp -d)
git clone -q "$srv/origin.git" "$seed/seed" 2> /dev/null
cd "$seed/seed"
git config user.name "Олена"
git config user.email "olena@example.com"
for i in 1 2 3; do echo "$i" > f.txt; git add f.txt; git commit -q -m "Крок $i"; done
git push -q origin main
work=$(mktemp -d)
git clone -q --depth 1 "file://$srv/origin.git" "$work/shallow"
git -C "$work/shallow" rev-list --count HEAD`,
      sh`#!/usr/bin/env bash
# Керування remote: add, rename, set-url, remove
work=$(mktemp -d)
cd "$work"
git init -q -b main
git remote add origin /tmp/one.git
git remote rename origin main-server
git remote set-url main-server /tmp/two.git
git remote get-url main-server
git remote remove main-server
git remote | wc -l`,
      sh`#!/usr/bin/env bash
# аварія: клонувати неіснуючий репозиторій неможливо, код 128
work=$(mktemp -d)
cd "$work"
git clone /немає/такого/репозиторію.git`,
    ],
    note: "git clone копіює всю історію й налаштовує origin. З --depth 1 робиться поверхневий клон, а git remote add, rename, set-url і remove керують підключеннями, змінюючи лише .git/config.",
    work: "Розробник, що приєднується до проєкту, починає з git clone. Команда remote set-url потрібна, коли репозиторій переїздить на іншу адресу або команда переходить з HTTPS на SSH, а поверхневий клон прискорює збірки в CI.",
    tasks: [
      "Що робить git clone і чим клон відрізняється від простого копіювання папки?",
      "Як змінити адресу вже налаштованого remote і перевірити результат?",
    ],
  },
  {
    t: "git fetch: отримати без змін",
    ch: "Віддалені репозиторії",
    easy: "Fetch — безпечна розвідка: Git дивиться, що нового на сервері, і завантажує це до себе, але нічого не змінює ні у ваших гілках, ні в робочій папці. Потім ви самі вирішуєте, що з цим робити.",
    p: [
      "Колеги працюють паралельно, і на сервері з'являються нові коміти. Щоб дізнатися про них, використовують <code>git fetch</code>. Команда звертається до remote, завантажує всі нові коміти й гілки та <b>оновлює віддалені відстежувані гілки</b>, наприклад <code>origin/main</code>. Ваші власні гілки та робоча папка при цьому не змінюються взагалі.",
      "Саме це робить fetch безпечним: його можна запускати будь-коли, навіть посеред роботи, нічого не зламавши. Після нього ви розглядаєте новини й вирішуєте, як їх інтегрувати. <code>git log main..origin/main</code> покаже, які коміти з'явились на сервері, <code>git diff main origin/main</code> — що саме змінилось, а <code>git status</code> повідомить, що ваша гілка відстала («behind») на кілька комітів.",
      "Інтегрувати отримане можна по-різному: <code>git merge origin/main</code> зіллє зміни в поточну гілку, <code>git rebase origin/main</code> перенесе ваші коміти поверх них, а <code>git switch -c нова origin/гілка</code> створить локальну гілку з віддаленої. Саме це робить <code>git pull</code>, але в одну дію. Окремий fetch дає зупинитись між кроками й подивитись.",
      "Параметри fetch: <code>git fetch ім'я</code> звертається до конкретного remote, <code>git fetch --all</code> — до всіх налаштованих. Параметр <code>--prune</code> (<code>-p</code>) видаляє локальні відстежувані гілки, яких уже немає на сервері (після видалення гілки колегою): без нього список <code>git branch -r</code> засмічується «примарами». Налаштування <code>git config fetch.prune true</code> робить це завжди автоматично.",
      "Fetch також завантажує <b>теги</b>, що вказують на отримані коміти. Для всіх тегів, навіть не пов'язаних із гілками, є <code>git fetch --tags</code>. Якщо вам потрібен лише один коміт чи гілка, можна вказати рефспек: <code>git fetch origin main</code> отримає тільки main. Знання рефспеків потрібне рідко, але дозволяє, наприклад, отримати pull request у вигляді гілки на деяких серверах.",
      "У скриптах fetch зручно поєднувати з перевіркою відставання: після нього <code>git rev-list --count HEAD..@{u}</code> дає число комітів на сервері, яких у вас немає (<code>@{u}</code> — скорочення для відстежуваної гілки). Якщо число більше нуля, є що підтягувати. Багато редакторів і інструментів роблять fetch у фоні, щоб показувати індикатор «є нове».",
      "Звичка: перед початком роботи, перед створенням гілки і перед відправленням виконуйте fetch і дивіться, що змінилось. Це дешево, безпечно й вберігає від сюрпризів на кшталт «push відхилено, бо хтось випередив». Про те, що робити, коли це все ж трапилось, поговоримо в уроці про відхилений push.",
    ],
    code: [
      sh`#!/usr/bin/env bash
# Підготовка: «сервер» і двоє розробників
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
git clone -q "$srv/origin.git" "$work/bohdan" 2> /dev/null
for d in olena bohdan; do git -C "$work/$d" config user.name "$d"; git -C "$work/$d" config user.email "$d@example.com"; done
echo 1 > "$work/olena/f.txt"
git -C "$work/olena" add f.txt
git -C "$work/olena" commit -q -m "Перший від Олени"
git -C "$work/olena" push -q origin main
# Богдан робить fetch: origin/main оновилась, його main — ні
git -C "$work/bohdan" fetch -q
git -C "$work/bohdan" log --format=%s origin/main
git -C "$work/bohdan" branch --show-current | wc -l`,
      sh`#!/usr/bin/env bash
# Що нового: main..origin/main і лічильник відставання
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
git clone -q "$srv/origin.git" "$work/bohdan"
cd "$work/bohdan"
git config user.name "Богдан"
git config user.email "bohdan@example.com"
echo 2 > g.txt && git add g.txt && git commit -q -m "Від Богдана"
git push -q origin main
cd "$work/olena"
git fetch -q
git log --format=%s main..origin/main
git rev-list --count HEAD..@{u}`,
      sh`#!/usr/bin/env bash
# fetch --prune прибирає відстежувані гілки, яких уже немає на сервері
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
git push -q origin main:old-branch
git fetch -q
git branch -r | wc -l
git push -q origin --delete old-branch
git fetch -q --prune
git branch -r | wc -l`,
      sh`#!/usr/bin/env bash
# аварія: fetch із неіснуючого remote дає код 128
work=$(mktemp -d)
cd "$work"
git init -q -b main
git fetch origin`,
    ],
    note: "git fetch завантажує нове з сервера й оновлює origin/main, але не чіпає ваші гілки й папку. --prune прибирає гілки, видалені на сервері. Інтегрує отримане merge або rebase, а pull робить fetch і merge разом.",
    work: "Досвідчені розробники роблять fetch перед початком роботи й перед відправленням, щоб бачити зміни колег без ризику. Редактори виконують його у фоні, а CI використовує fetch для перевірки відставання гілки від main.",
    tasks: [
      "Що змінює git fetch, а що залишає недоторканим?",
      "Як побачити, які коміти з'явились на сервері, і що робить параметр --prune?",
    ],
  },
  {
    t: "git pull: fetch і merge",
    ch: "Віддалені репозиторії",
    easy: "Pull — це fetch і merge в одній команді: завантажити нове з сервера й одразу влити його у вашу гілку. Зручно, але менш обережно, ніж робити ці два кроки окремо.",
    p: [
      "Команда <code>git pull</code> — скорочення для двох дій: спочатку <code>git fetch</code> (завантажити новини з відстежуваного remote), потім <code>git merge</code> віддаленої гілки у поточну. Якщо ваша гілка просто відстала, а власних нових комітів немає, злиття зводиться до перемотування (fast-forward), і результат тихий та чистий.",
      "Складніше, коли і ви, і колега додали нові коміти: історії розійшлись. Тоді pull виконує справжнє злиття з merge-комітом, а якщо зміни зачіпають одні й ті самі рядки, виникає конфлікт, який розв'язують так само, як у главі про злиття. Нових Git-користувачів часто лякає, що «pull щось зламав», хоча насправді це звичайне злиття, яке вони не планували.",
      "Починаючи з Git 2.27, а особливо з 2.33, команда <code>git pull</code> на розбіжній історії вимагає, щоб ви явно вказали стратегію, інакше відмовляється з повідомленням «Need to specify how to reconcile divergent branches». Є три шляхи: <code>--no-rebase</code> (злиття, що є поведінкою «за замовчуванням»), <code>--rebase</code> (перенести ваші коміти поверх чужих) і <code>--ff-only</code> (дозволити лише перемотування).",
      "Щоб не вказувати щоразу, задайте налаштування: <code>git config pull.rebase false</code> (завжди злиття), <code>git config pull.rebase true</code> (завжди rebase) або <code>git config pull.ff only</code> (лише безпечні випадки). Багато досвідчених розробників вибирають <code>pull.ff only</code>: pull нічого не робить, якщо історії розійшлись, і ви свідомо вибираєте між merge і rebase.",
      "Різниця merge і rebase при pull — це питання вигляду історії. Merge лишає merge-коміт «ось тут синхронізувались із сервером», а історія нелінійна. Rebase переносить ваші локальні коміти поверх чужих, і історія лишається прямою. Але rebase переписує ваші коміти, тому його застосовують лише до комітів, що ще не відправлені (докладно в главі 07).",
      "Нагадаємо про безпеку: pull змінює вашу гілку й робочу папку, тому перед ним бажано мати чисту робочу папку. Якщо зміни не конфліктують із завантаженими, Git перенесе їх разом, інакше відмовить із поясненням. Для обережності робіть спочатку <code>git fetch</code> і дивіться <code>git log main..origin/main</code>, а потім вирішуйте, чи зливати зараз.",
      "Окремо про відстежувану гілку: pull знає, звідки брати, лише якщо гілка пов'язана з віддаленою (upstream). Для <code>main</code> після клонування це вже налаштовано. Для нової гілки спершу потрібен <code>git push -u</code>. Без цього Git напише «There is no tracking information for the current branch» і попросить вказати, звідки тягнути.",
    ],
    code: [
      sh`#!/usr/bin/env bash
# pull з перемотуванням: Богдан просто відстав
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
git clone -q "$srv/origin.git" "$work/bohdan"
cd "$work/olena"
echo 2 > g.txt && git add g.txt && git commit -q -m "Від Олени"
git push -q origin main
cd "$work/bohdan"
git pull -q
git log --format=%s`,
      sh`#!/usr/bin/env bash
# pull на розбіжній історії зі злиттям: вказуємо стратегію явно
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
git config pull.rebase false
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
git clone -q "$srv/origin.git" "$work/bohdan"
cd "$work/bohdan"
git config user.name "Богдан"
git config user.email "bohdan@example.com"
git config pull.rebase false
echo 2 > g.txt && git add g.txt && git commit -q -m "Від Богдана"
git push -q origin main
cd "$work/olena"
echo 3 > h.txt && git add h.txt && git commit -q -m "Від Олени"
git pull -q --no-edit
git rev-list --merges --count HEAD`,
      sh`#!/usr/bin/env bash
# pull --rebase: лінійна історія без merge-коміту
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
git clone -q "$srv/origin.git" "$work/bohdan"
cd "$work/bohdan"
git config user.name "Богдан"
git config user.email "bohdan@example.com"
echo 2 > g.txt && git add g.txt && git commit -q -m "Від Богдана"
git push -q origin main
cd "$work/olena"
echo 3 > h.txt && git add h.txt && git commit -q -m "Від Олени"
git pull -q --rebase
git log --format=%s
git rev-list --merges --count HEAD`,
      sh`#!/usr/bin/env bash
# аварія: pull --ff-only відмовляє, коли історії розійшлись (код 128)
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
git clone -q "$srv/origin.git" "$work/bohdan"
cd "$work/bohdan"
git config user.name "Богдан"
git config user.email "bohdan@example.com"
echo 2 > g.txt && git add g.txt && git commit -q -m "Від Богдана"
git push -q origin main
cd "$work/olena"
echo 3 > h.txt && git add h.txt && git commit -q -m "Від Олени"
git pull --ff-only`,
    ],
    note: "git pull = fetch + merge. На розбіжній історії задайте стратегію: --no-rebase, --rebase або --ff-only (або через pull.rebase й pull.ff). Перед pull тримайте чисту робочу папку, а нову гілку спершу пов'язуйте з upstream.",
    work: "Щоранку розробник робить pull у main, щоб почати зі свіжого коду. Команди домовляються про політику pull.ff only чи pull.rebase, щоб не отримувати несподіваних merge-комітів із назвою «Merge branch main of …».",
    tasks: [
      "Із яких двох команд складається git pull і коли він зводиться до перемотування?",
      "Яку стратегію задають параметри --no-rebase, --rebase та --ff-only?",
    ],
  },
  {
    t: "git push і відстежувані гілки",
    ch: "Віддалені репозиторії",
    easy: "Push — відправка ваших комітів на сервер, щоб їх побачили інші. Спершу гілку треба «познайомити» з серверною гілкою (upstream): після цього Git знає, куди відправляти й звідки тягнути, і в статусі показує, хто попереду.",
    p: [
      "Команда <code>git push ім'я-remote гілка</code> відправляє ваші нові коміти на сервер і пересуває там гілку вперед. Типовий запис — <code>git push origin main</code>. Сервер приймає push, лише якщо його можна виконати як перемотування: ваша гілка має бути прямим продовженням серверної. Інакше push відхиляється, і про це наступний урок.",
      "Для нової гілки використовують <code>git push -u origin назва</code> (<code>-u</code> — це <code>--set-upstream</code>). Крім відправлення, вона записує <b>зв'язок</b> між локальною гілкою й <code>origin/назва</code>. Після цього короткі <code>git push</code> і <code>git pull</code> без аргументів знають, куди й звідки. Зв'язок живе в <code>.git/config</code> у розділі <code>[branch \"назва\"]</code>.",
      "Побачити зв'язок і відставання допомагає <code>git branch -vv</code>: у квадратних дужках стоїть відстежувана гілка й числа «ahead N» (ви попереду) чи «behind M» (ви позаду). Те саме показує <code>git status</code>: «Your branch is ahead of 'origin/main' by 2 commits». Скорочення <code>@{u}</code> (або <code>@{upstream}</code>) у командах означає саме відстежувану гілку, наприклад <code>git log @{u}..HEAD</code> покаже невідправлені коміти.",
      "Налаштування <code>push.default</code> визначає, що робить <code>git push</code> без аргументів. Значення за замовчуванням <code>simple</code> відправляє лише поточну гілку й лише в однойменну віддалену, а відмовляється, якщо імена різні або upstream не заданий. Налаштування <code>push.autoSetupRemote true</code> (Git 2.37+) автоматично створює upstream при першому push нової гілки, що позбавляє від <code>-u</code>.",
      "Інші корисні форми. <code>git push origin локальна:віддалена</code> відправляє локальну гілку під іншою назвою. <code>git push origin --delete назва</code> видаляє гілку на сервері (після злиття pull request-а). <code>git push --tags</code> відправляє теги, а <code>git push --follow-tags</code> лише анотовані теги, що вказують на відправлені коміти. Параметр <code>--dry-run</code> показує, що було б відправлено, нічого не відправляючи.",
      "Що відправлено, те видно всім. Тому перед push корисно переглянути <code>git log @{u}..HEAD --oneline</code> (які саме коміти підуть) і переконатись, що в них немає секретів і службових файлів. Видалити коміт із сервера після того, як з нього вже забрали колеги, складно й неприємно, тому відправляйте обдумано.",
      "Типова послідовність щодня: <code>git switch -c fix</code>, коміти, <code>git push -u origin fix</code>, відкриття pull request-а, а після злиття — <code>git switch main</code>, <code>git pull</code> і видалення гілки. Усі описані команди ви можете повторити локально з «голим» репозиторієм у ролі сервера, саме так працюють завдання цього курсу.",
    ],
    code: [
      sh`#!/usr/bin/env bash
# push -u: відправити й запам'ятати upstream
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
git switch -q -c feature
echo 2 > g.txt && git add g.txt && git commit -q -m "Функція"
git push -q -u origin feature
git branch -vv | awk '{print $1, $2, $3}' | sed 's/^\* //'
git rev-parse --abbrev-ref @{u}`,
      sh`#!/usr/bin/env bash
# Невідправлені коміти й відставання: @{u}..HEAD
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
echo 2 > g.txt && git add g.txt && git commit -q -m "Ще не відправлено"
git log --format=%s @{u}..HEAD
git status --short --branch | head -1`,
      sh`#!/usr/bin/env bash
# Видалення гілки на сервері та --dry-run
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
git push -q origin main:feature
git --git-dir="$srv/origin.git" branch --format='%(refname:short)'
git push -q origin --delete feature
git --git-dir="$srv/origin.git" branch --format='%(refname:short)'`,
      sh`#!/usr/bin/env bash
# аварія: для нової гілки без upstream push не знає, куди відправляти (код 128)
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
git switch -q -c feature
echo 2 > g.txt && git add g.txt && git commit -q -m "Функція"
git push`,
    ],
    note: "git push -u origin гілка відправляє коміти й запам'ятовує upstream, після чого достатньо git push і git pull. @{u}..HEAD показує невідправлені коміти, а git push origin --delete видаляє гілку на сервері.",
    work: "Щоденний цикл: нова гілка, коміти, push -u, pull request. Перед відправленням розробник дивиться git log @{u}..HEAD, щоб переконатись, що в push не потрапить зайве, адже відкликати відправлене складно.",
    tasks: [
      "Що робить параметр -u у git push -u origin feature і навіщо він потрібен?",
      "Як подивитись, які коміти ще не відправлені, і як видалити гілку на сервері?",
    ],
  },
  {
    t: "Відхилений push: що робити",
    ch: "Віддалені репозиторії",
    easy: "Сервер не прийме ваші коміти, якщо там уже є чужі, яких у вас немає: він не хоче затерти чужу роботу. Рішення просте: спершу забрати чуже, поєднати зі своїм і лише потім відправити.",
    p: [
      "Типова ситуація: ви закомітили зміни, виконали <code>git push</code> і побачили червоні рядки <code>! [rejected] main -&gt; main (fetch first)</code> або <code>(non-fast-forward)</code>. Це не збій, а захист: за час вашої роботи колега відправив власні коміти в ту саму гілку, і сервер відмовляється пересунути її так, щоб ці коміти зникли.",
      "Причина — гілка на сервері має коміти, яких немає у вашій локальній історії. Відправлення вашої гілки <i>перезаписало б</i> серверну, стерши чужі коміти. Git за замовчуванням цього не дозволяє: push приймається лише як перемотування. Тому вам спершу треба отримати чужі коміти й поєднати їх зі своїми.",
      "Стандартне розв'язання у два кроки: <code>git pull</code> (або <code>git pull --rebase</code>), а потім повторити <code>git push</code>. Pull завантажує чужі коміти й або зливає їх із вашими, або переносить ваші поверх. Якщо трапиться конфлікт, розв'яжіть його як зазвичай, завершіть злиття чи rebase й лише тоді відправляйте.",
      "Чому не варто просто «примусити» push? Параметр <code>--force</code> (<code>-f</code>) змушує сервер прийняти вашу історію, навіть якщо це стирає чужі коміти. Колеги втратять роботу, а їхні гілки опиняться розсинхронізованими. Тому <code>--force</code> у спільних гілках неприпустимий; в особливих випадках його замінює безпечніший <code>--force-with-lease</code> (наступний урок).",
      "Є ще варіанти відхилення. Якщо гілка на сервері захищена (наприклад, <code>main</code> із правилом «лише через pull request»), push відхилять незалежно від історії, з поясненням у повідомленні. Тоді потрібно створити гілку й відкрити pull request. А повідомлення «Permission denied» чи «Authentication failed» говорить про права доступу, а не про історію, і розв'язується на рівні облікових даних.",
      "Профілактика проста: перед початком роботи й перед push виконуйте <code>git pull</code> (чи <code>fetch</code>). Робіть коміти й push частіше, а не раз на тиждень: чим менше розходження, тим легше його поєднати. Працюйте у власній гілці завдання: відхилень у ній практично не буває, бо ніхто, крім вас, туди не пише.",
      "Типова помилка — вирішити, що причина в налаштуваннях, і почати міняти конфігурацію. Насправді історія гілки просто розійшлась, і виправляє це лише об'єднання комітів. Не панікуйте й не шукайте «магічну» команду: відхилений push — нормальний етап командної роботи. Запам'ятайте ланцюжок «відхилили — pull — (розв'язали конфлікти) — push» і виконуйте його спокійно. Стан репозиторію під час цього завжди можна перевірити через <code>git status</code> та <code>git log --graph --oneline --all</code>.",
    ],
    code: [
      sh`#!/usr/bin/env bash
# Богдан випередив Олену; Олена забирає чуже й відправляє
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
git config pull.rebase false
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
git clone -q "$srv/origin.git" "$work/bohdan"
cd "$work/bohdan"
git config user.name "Богдан"
git config user.email "bohdan@example.com"
echo 2 > b.txt && git add b.txt && git commit -q -m "Від Богдана"
git push -q origin main
cd "$work/olena"
echo 3 > o.txt && git add o.txt && git commit -q -m "Від Олени"
git pull -q --no-edit
git push -q origin main
git --git-dir="$srv/origin.git" log --format=%s`,
      sh`#!/usr/bin/env bash
# Той самий випадок із rebase: історія лишається лінійною
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
git clone -q "$srv/origin.git" "$work/bohdan"
cd "$work/bohdan"
git config user.name "Богдан"
git config user.email "bohdan@example.com"
echo 2 > b.txt && git add b.txt && git commit -q -m "Від Богдана"
git push -q origin main
cd "$work/olena"
echo 3 > o.txt && git add o.txt && git commit -q -m "Від Олени"
git pull -q --rebase
git push -q origin main
git --git-dir="$srv/origin.git" rev-list --merges --count main`,
      sh`#!/usr/bin/env bash
# Діагностика перед pull: скільки комітів на сервері, яких немає в мене
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
git clone -q "$srv/origin.git" "$work/bohdan"
cd "$work/bohdan"
git config user.name "Богдан"
git config user.email "bohdan@example.com"
echo 2 > b.txt && git add b.txt && git commit -q -m "Від Богдана"
git push -q origin main
cd "$work/olena"
echo 3 > o.txt && git add o.txt && git commit -q -m "Від Олени"
git fetch -q
git rev-list --left-right --count HEAD...@{u} | tr '\t' ' '`,
      sh`#!/usr/bin/env bash
# аварія: push відхилено, бо на сервері є чужий коміт (код 1)
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
git clone -q "$srv/origin.git" "$work/bohdan"
cd "$work/bohdan"
git config user.name "Богдан"
git config user.email "bohdan@example.com"
echo 2 > b.txt && git add b.txt && git commit -q -m "Від Богдана"
git push -q origin main
cd "$work/olena"
echo 3 > o.txt && git add o.txt && git commit -q -m "Від Олени"
git push origin main`,
    ],
    note: "Push відхиляється, коли на сервері є коміти, яких немає у вас. Розв'язання: git pull (або --rebase), розв'язати конфлікти, потім push. Не вмикайте --force у спільних гілках: він стирає чужу роботу.",
    work: "Відхилений push трапляється щодня в активних командах. Ланцюжок pull, розв'язання конфліктів, push виконують автоматично, а правила захисту main змушують працювати через гілки й pull request-и, щоб відхилень узагалі не було.",
    tasks: [
      "Чому сервер відхиляє push і що треба зробити, щоб його прийняли?",
      "Чому --force небезпечний для спільної гілки?",
    ],
  },
  {
    t: "push --force-with-lease",
    ch: "Віддалені репозиторії",
    adv: true,
    easy: "Іноді історію власної гілки справді доводиться переписати, і тоді звичайний push не пройде. Force-with-lease — це «силовий» push із запобіжником: сервер прийме його, лише якщо там усе так, як ви востаннє бачили, а чужих комітів немає.",
    p: [
      "Є легітимні випадки, коли вам потрібно замінити історію вже відправленої гілки: ви зробили <code>git commit --amend</code>, виконали rebase гілки завдання або склеїли коміти перед рев'ю. Після цього ваша локальна гілка вже не є продовженням серверної, і звичайний <code>git push</code> відхиляється. Єдиний вихід — примусова відправка, і саме тут критично важливо зробити її безпечно.",
      "Проста форма <code>git push --force</code> замінює серверну гілку вашою без жодних перевірок. Якщо за цей час колега додав у гілку свій коміт, ви його безповоротно зітрете, навіть не помітивши. Тому <code>--force</code> вважається небезпечним. Параметр <code>--force-with-lease</code> робить те саме, але додає умову: <b>серверна гілка має бути саме такою, якою ви її востаннє бачили</b>.",
      "Як це працює: Git порівнює поточне положення гілки на сервері зі значенням вашого відстежуваного <code>origin/гілка</code>. Якщо вони збігаються (ніхто нічого не додавав), «оренда» дійсна, і push проходить. Якщо на сервері з'явились нові коміти, яких ви не бачили, Git відмовить із повідомленням «stale info» і нічого не перезапише. Ви зможете виконати fetch, подивитись чужі коміти й вирішити, що робити.",
      "Є тонкість, яка перетворює захист на ілюзію. Якщо ви перед force-push виконали <code>git fetch</code> і при цьому не переглянули завантажене, ваш <code>origin/гілка</code> оновився, і Git вважатиме «оренду» дійсною: він порівнює з уже оновленим значенням. Тому безпечний порядок такий: fetch, оглянути чужі коміти, інтегрувати їх, і лише потім force-with-lease. Параметр <code>--force-if-includes</code> додає ще одну перевірку саме на цей випадок.",
      "Можна зробити «оренду» явною: <code>--force-with-lease=гілка:хеш</code> спрацює лише тоді, коли гілка на сервері дорівнює вказаному хешу. Це зручно в скриптах, де ви точно знаєте, що очікуєте. Вдалою практикою є завести аліас: <code>git config --global alias.pushf \"push --force-with-lease\"</code>, щоб випадково не набрати голий <code>--force</code>.",
      "Правило використання: примусова відправка допустима лише для <b>власних</b> гілок, над якими ніхто, крім вас, не працює (гілка завдання до злиття pull request-а). У спільних гілках на кшталт <code>main</code> її не застосовують узагалі, і сервери зазвичай блокують її правилами захисту. Якщо ж ви змушені переписати спільну гілку, спершу попередьте команду.",
      "Після force-push колеги, які вже мали стару версію гілки, побачать розбіжність історії при наступному pull. Їм доведеться оновити свої копії, наприклад <code>git fetch</code> і <code>git reset --hard origin/гілка</code> (за умови, що локальних невідправлених змін немає). Тому переписування історії — завжди домовленість, а не особисте рішення.",
    ],
    code: [
      sh`#!/usr/bin/env bash
# Після amend звичайний push відхиляється, а force-with-lease проходить
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
git switch -q -c feature
echo 2 > g.txt && git add g.txt && git commit -q -m "Функція (чернетка)"
git push -q -u origin feature
git commit -q --amend -m "Функція"
git push -q origin feature 2> /dev/null || echo "звичайний push відхилено"
git push -q --force-with-lease origin feature
git --git-dir="$srv/origin.git" log -1 --format=%s feature`,
      sh`#!/usr/bin/env bash
# Явна «оренда»: дозволити перезапис лише з відомого хеша
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
echo 2 > g.txt && git add g.txt && git commit -q -m "Друга"
git push -q origin main
known=$(git rev-parse origin/main)
git commit -q --amend -m "Друга (виправлено)"
git push -q --force-with-lease=main:"$known" origin main
git --git-dir="$srv/origin.git" log -1 --format=%s main`,
      sh`#!/usr/bin/env bash
# Аліас для безпечного force-push
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config alias.pushf "push --force-with-lease"
git config --get alias.pushf`,
      sh`#!/usr/bin/env bash
# аварія: колега встиг додати коміт, force-with-lease відмовляє (код 1)
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
git switch -q -c feature
echo 2 > g.txt && git add g.txt && git commit -q -m "Функція"
git push -q -u origin feature
git clone -q "$srv/origin.git" "$work/bohdan"
cd "$work/bohdan"
git config user.name "Богдан"
git config user.email "bohdan@example.com"
git switch -q feature
echo 3 > b.txt && git add b.txt && git commit -q -m "Правка Богдана"
git push -q origin feature
cd "$work/olena"
git commit -q --amend -m "Функція (переписано)"
git push --force-with-lease origin feature`,
    ],
    note: "--force-with-lease перезаписує серверну гілку лише тоді, коли вона така, якою ви її востаннє бачили, і не стирає чужих комітів. Застосовуйте його тільки до власних гілок і ніколи — до main.",
    work: "Після amend або rebase гілки завдання розробники роблять push --force-with-lease, щоб оновити pull request. Аліас на цю команду й правила захисту main не дають випадково затерти чужу роботу голим --force.",
    tasks: [
      "Чим --force-with-lease безпечніший за --force і коли він відмовить?",
      "Чому перед force-push не слід бездумно робити fetch і для яких гілок force-push допустимий?",
    ],
  },
  {
    t: "Кілька remote: origin і upstream",
    ch: "Віддалені репозиторії",
    adv: true,
    easy: "Репозиторій може дружити з кількома серверами одночасно. Типовий випадок з open source: у вас є власна копія проєкту (origin), а оригінал, з якого ви її зробили, підключений як upstream, щоб підтягувати нові зміни.",
    p: [
      "Remote-ів може бути скільки завгодно, кожен зі своїм іменем. Типова схема в open source називається <b>fork workflow</b>: ви не маєте права писати в оригінальний проєкт, тому створюєте на сервісі власну копію (fork). Вона й стає вашим <code>origin</code>. Оригінал підключають як <code>upstream</code>: з нього ви лише читаєте нові зміни, а відправляєте їх у свій origin та пропонуєте через pull request.",
      "Налаштування просте: <code>git remote add upstream адреса-оригіналу</code>. Далі <code>git remote -v</code> показує обидва. Команда <code>git fetch upstream</code> завантажує нові коміти оригіналу в гілки <code>upstream/main</code> тощо. Ваші власні гілки при цьому не змінюються, як і в звичайному fetch: ви вирішуєте, що з цим робити.",
      "Щоб оновити свій main, виконайте: <code>git switch main</code>, <code>git fetch upstream</code>, <code>git merge --ff-only upstream/main</code> (або <code>git rebase upstream/main</code>), потім <code>git push origin main</code>. Так ваша копія наздоганяє оригінал. Рекомендація: не комітьте в свій main, а працюйте в гілках; тоді main завжди перемотується до upstream/main без конфліктів.",
      "Нову гілку для завдання створюйте від свіжого upstream: <code>git switch -c fix upstream/main</code>. Вона одразу стартує з актуального коду оригіналу. Після роботи відправляєте її у свій origin (<code>git push -u origin fix</code>) і відкриваєте pull request з вашого форка в оригінал. Коли pull request злито, гілку видаляють, а main знову підтягують із upstream.",
      "Важливо мати чітке уявлення, що куди йде. Команда <code>git push</code> без аргументів іде в upstream <i>поточної гілки</i> (зазвичай origin). Щоб випадково не відправити в оригінал, багато хто забороняє push туди на рівні налаштувань: <code>git remote set-url --push upstream DISABLED</code> замінює адресу відправлення на неіснуючу, і push у upstream завжди провалюється з очевидною помилкою.",
      "Кілька remote потрібні не лише для форків. Можна мати окремі сервери для резервної копії, для CI чи для деплою (наприклад, <code>git push production main</code> запускає розгортання). Можна підключити колегу напряму: <code>git remote add bohdan /шлях/до/його/репозиторію</code>, і тоді <code>git fetch bohdan</code> дозволить подивитись його гілки без публікації на сервері.",
      "Перелік гілок усіх remote показує <code>git branch -r</code>, де імена мають вигляд <code>ім'я/гілка</code>. Для прибирання застарілих використовують <code>git fetch --all --prune</code>. Звичка називати remote осмислено (<code>origin</code>, <code>upstream</code>, <code>backup</code>) і періодично дивитись <code>git remote -v</code> рятує від відправлення не туди.",
    ],
    code: [
      sh`#!/usr/bin/env bash
# Fork workflow: origin — наша копія, upstream — оригінал
base=$(mktemp -d)
git init -q --bare -b main "$base/upstream.git"
seed=$(mktemp -d)
git clone -q "$base/upstream.git" "$seed/s" 2> /dev/null
cd "$seed/s"
git config user.name "Автор"
git config user.email "author@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Оригінальний коміт"
git push -q origin main
git clone -q --bare "$base/upstream.git" "$base/origin.git"
work=$(mktemp -d)
git clone -q "$base/origin.git" "$work/my"
cd "$work/my"
git remote add upstream "$base/upstream.git"
git remote
git remote -v | awk '{print $1, $3}' | sort -u`,
      sh`#!/usr/bin/env bash
# Підтягуємо новини оригіналу в свій main і в свій origin
base=$(mktemp -d)
git init -q --bare -b main "$base/upstream.git"
seed=$(mktemp -d)
git clone -q "$base/upstream.git" "$seed/s" 2> /dev/null
cd "$seed/s"
git config user.name "Автор"
git config user.email "author@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Перший"
git push -q origin main
git clone -q --bare "$base/upstream.git" "$base/origin.git"
work=$(mktemp -d)
git clone -q "$base/origin.git" "$work/my"
cd "$seed/s"
echo 2 > g.txt && git add g.txt && git commit -q -m "Новий в оригіналі"
git push -q origin main
cd "$work/my"
git remote add upstream "$base/upstream.git"
git fetch -q upstream
git merge -q --ff-only upstream/main
git push -q origin main
git log --format=%s
git --git-dir="$base/origin.git" log -1 --format=%s main`,
      sh`#!/usr/bin/env bash
# Захист від випадкового push в оригінал
base=$(mktemp -d)
git init -q --bare -b main "$base/upstream.git"
work=$(mktemp -d)
cd "$work"
git init -q -b main
git remote add upstream "$base/upstream.git"
git remote set-url --push upstream DISABLED
git remote get-url --push upstream
git remote get-url upstream | grep -c 'upstream.git'`,
      sh`#!/usr/bin/env bash
# аварія: підтягнути гілку з remote, якого не існує, неможливо (код 128)
work=$(mktemp -d)
cd "$work"
git init -q -b main
git remote add origin /tmp/origin.git
git fetch upstream`,
    ],
    note: "У fork workflow origin — ваша копія, upstream — оригінал. Новини беруть через git fetch upstream та merge --ff-only, а нові гілки стартують від upstream/main. Push в оригінал можна заблокувати через set-url --push DISABLED.",
    work: "Внесок в open source йде так: fork, клон, remote add upstream, гілка від upstream/main, push в origin, pull request. Окремі remote для резервних копій і деплою теж трапляються часто, а set-url --push страхує від помилок.",
    tasks: [
      "Яку роль відіграють origin і upstream у fork workflow?",
      "Як оновити свій main з оригінального репозиторію й не відправити нічого в оригінал випадково?",
    ],
  },
];
