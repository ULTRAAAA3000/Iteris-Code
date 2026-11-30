import { sh } from "../bash/sh.js";

export const LESSONS_07 = [
  {
    t: "git stash: відкласти роботу",
    ch: "Stash, теги, rebase і пошук помилок",
    easy: "Stash — шухляда для незакінченої роботи. Прийшло термінове завдання, а ваші зміни ще не готові до коміту: ховаєте їх у шухляду, працюєте над терміновим, а потім дістаєте свою роботу назад.",
    p: [
      "Типова ситуація: ви посеред роботи над функцією, файли змінені, а колега просить негайно глянути гілку чи виправити помилку. Закомітити напівготове не хочеться, а перемкнутись із конфліктуючими змінами Git не дасть. Тут допомагає <code>git stash</code>: вона знімає всі зміни відстежуваних файлів (і проіндексовані, і ні), ховає їх у спеціальне сховище й повертає робочу папку до стану останнього коміту.",
      "Щоб повернути відкладене, використовують <code>git stash pop</code>: вона застосовує останній stash до робочої папки й <b>видаляє</b> його зі списку. Якщо хочете зберегти stash після застосування (наприклад, щоб застосувати в кількох гілках), скористайтесь <code>git stash apply</code>: вона застосовує, але лишає запис. Видалити непотрібний stash можна через <code>git stash drop</code>, а очистити всі через <code>git stash clear</code>.",
      "Stash може містити багато записів, і вони складаються як стопка: найновіший має назву <code>stash@{0}</code>, попередній <code>stash@{1}</code> і так далі. Перегляд списку: <code>git stash list</code>. Щоб потім розуміти, що де, давайте запису назву: <code>git stash push -m \"чернетка фільтра\"</code>. Конкретний запис застосовують так: <code>git stash pop stash@{1}</code>.",
      "За замовчуванням stash не торкається <b>неслідкованих</b> файлів, адже Git їх не відстежує. Щоб відкласти й нові файли, додайте <code>-u</code> (<code>--include-untracked</code>), а щоб відкласти ще й ігноровані, <code>-a</code>. Типова помилка: «я зробив stash, а нового файлу в папці лишилось»: саме через це. З параметром <code>-u</code> папка стане справді чистою.",
      "Подивитись, що лежить у записі, можна без застосування: <code>git stash show</code> дає зведення, а <code>git stash show -p</code> повний diff. Інколи зручно перетворити stash на гілку: <code>git stash branch нова-гілка</code> створює гілку від коміту, на якому робили stash, застосовує зміни й видаляє запис. Це розв'язує конфлікти, якщо за час «лежання» код сильно змінився.",
      "При <code>pop</code> і <code>apply</code> можливі конфлікти, якщо відкладені зміни зачіпають ті самі рядки, що змінились за цей час. Тоді Git лишає файли з маркерами, як при злитті, а stash при <code>pop</code> <i>не видаляється</i> (щоб ви не втратили роботу). Розв'яжіть конфлікт звично, виконайте <code>git add</code>, а непотрібний запис видаліть вручну через <code>git stash drop</code>.",
      "Stash — тимчасове сховище, а не архів. Записи легко забути, а через місяці розібратись, що в них лежить, непросто. Тому: давайте назви, регулярно переглядайте <code>git stash list</code> і не тримайте там важливого надовго. Якщо робота справді варта збереження, надійніше закомітити її в окрему гілку: так вона є в історії й відправляється на сервер.",
    ],
    code: [
      sh`#!/usr/bin/env bash
# Відкласти зміни, зробити термінове, повернути
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo "стабільно" > f.txt && git add f.txt && git commit -q -m "Старт"
echo "півготова функція" >> f.txt
git stash push -q -m "чернетка функції"
git status --short | wc -l
cat f.txt
git stash pop -q
cat f.txt`,
      sh`#!/usr/bin/env bash
# Список stash і -u для неслідкованих файлів
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Старт"
echo 2 >> f.txt
echo "новий" > new.txt
git stash push -q -m "без нових файлів"
ls
git stash list | wc -l
git stash pop -q
git stash push -q -u -m "з новими файлами"
ls
git stash list | cut -d: -f3`,
      sh`#!/usr/bin/env bash
# stash branch перетворює запис на гілку
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Старт"
echo 2 >> f.txt
git stash push -q
git stash branch -q feature
git branch --show-current
git status --short
git stash list | wc -l`,
      sh`#!/usr/bin/env bash
# аварія: pop без записів завершується з кодом 1
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Старт"
git stash pop`,
    ],
    note: "git stash ховає зміни відстежуваних файлів, pop повертає й видаляє запис, apply лишає його. Для нових файлів потрібен -u, а записам давайте назви через push -m. Для важливого краще використовувати окрему гілку.",
    work: "Коли серед роботи просять терміново подивитись чужу гілку або виправити помилку, розробник робить stash, перемикається, а потім робить pop. Назви записів і регулярна перевірка git stash list не дають їм загубитись.",
    tasks: [
      "Чим git stash pop відрізняється від git stash apply?",
      "Чому нові файли не потрапляють у stash за замовчуванням і який параметр це змінює?",
    ],
  },
  {
    t: "Теги: легкі й анотовані",
    ch: "Stash, теги, rebase і пошук помилок",
    easy: "Тег — це постійна закладка на коміті з назвою, наприклад v1.0. На відміну від гілки, вона не рухається, тому ідеально підходить для позначення релізів, які потрібно знаходити роками.",
    p: [
      "Гілки рухаються разом із новими комітами, а іноді треба вказати на конкретний момент історії назавжди: «це версія 1.0, що пішла клієнтам». Для цього існують <b>теги</b>. Тег — це нерухоме ім'я коміту. Команда <code>git tag v1.0</code> ставить тег на поточний коміт, а <code>git tag v0.9 HEAD~3</code> на будь-який інший, і після цього <code>v1.0</code> можна використовувати в командах замість хеша.",
      "Бувають два види тегів. <b>Легкий</b> (lightweight) — просто ім'я, що вказує на коміт; це і є команда <code>git tag назва</code>. <b>Анотований</b> (annotated) створюється з параметром <code>-a</code> і повідомленням: <code>git tag -a v1.0 -m \"Перший реліз\"</code>. Це повноцінний об'єкт у базі, що зберігає автора, дату й опис (і за потреби підпис GPG). Для релізів користуються саме анотованими.",
      "Переглянути теги: <code>git tag</code> або <code>git tag -l 'v1.*'</code> зі шаблоном. Подробиці: <code>git show v1.0</code> показує для анотованого тега автора, повідомлення й коміт, на який він вказує. Тип об'єкта підкаже <code>git cat-file -t v1.0</code>: <code>tag</code> для анотованого й <code>commit</code> для легкого. Видалити локальний тег: <code>git tag -d v1.0</code>.",
      "Важлива різниця з гілками: теги <b>не відправляються</b> на сервер автоматично. Щоб відправити один, виконайте <code>git push origin v1.0</code>, а всі наявні <code>git push --tags</code>; зручніше <code>git push --follow-tags</code>, що відправляє лише анотовані теги, які вказують на відправлені коміти. Видалити тег на сервері: <code>git push origin --delete v1.0</code>. Клони отримують теги під час fetch.",
      "Іменування тегів зазвичай підпорядковується <b>семантичному версіонуванню</b>: <code>v1.4.2</code> означає мажорну, мінорну версії й виправлення. Мажорна змінюється при несумісних змінах, мінорна при нових можливостях, патч при виправленнях. Така схема дає зрозумілі правила для споживачів проєкту й сервісів, що автоматично збирають релізи за тегами.",
      "Корисна команда <code>git describe</code>: вона описує поточний коміт відносно найближчого тега, наприклад <code>v1.0-3-gabc1234</code> (три коміти після v1.0). Цей рядок часто підставляють у номер збірки програми. З параметром <code>--tags</code> враховуються й легкі теги. Якщо тегів немає, describe завершується помилкою.",
      "Теги не слід пересувати. Технічно можна перемістити тег командою <code>git tag -f</code>, але той, хто вже забрав старий, цього не помітить, і в різних людей «v1.0» вказуватиме на різні коміти. Якщо помилились із релізом, випустіть нову версію (<code>v1.0.1</code>), а не переписуйте стару. Незмінність тегів — основа довіри до релізів.",
    ],
    code: [
      sh`#!/usr/bin/env bash
# Легкий і анотований теги
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
for i in 1 2 3; do echo "$i" > f.txt; git add f.txt; git commit -q -m "Крок $i"; done
git tag v0.9 HEAD~2
git tag -a v1.0 -m "Перший реліз"
git tag
git cat-file -t v0.9
git cat-file -t v1.0`,
      sh`#!/usr/bin/env bash
# git describe відносно найближчого тега
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Реліз"
git tag -a v1.0 -m "Реліз 1.0"
echo 2 > g.txt && git add g.txt && git commit -q -m "Після релізу"
echo 3 > h.txt && git add h.txt && git commit -q -m "Ще один"
git describe | sed 's/-g[0-9a-f]*$//'`,
      sh`#!/usr/bin/env bash
# Відправка тегів на сервер
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Реліз"
git push -q -u origin main
git tag -a v1.0 -m "Реліз 1.0"
git --git-dir="$srv/origin.git" tag | wc -l
git push -q origin v1.0
git --git-dir="$srv/origin.git" tag`,
      sh`#!/usr/bin/env bash
# аварія: тег із такою назвою вже існує, код 128
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Реліз"
git tag v1.0
git tag v1.0`,
    ],
    note: "Тег — нерухоме ім'я коміту. Анотований (git tag -a -m) зберігає автора й опис і підходить для релізів, а легкий лише вказує на коміт. Теги не відправляються самі: потрібен push тега, а перемістити опублікований тег не можна.",
    work: "Релізи позначають анотованими тегами за семантичним версіонуванням, а CI збирає й публікує пакети саме за тегами. git describe підставляє в номер збірки відстань від останнього тега, тож кожну збірку можна зіставити з конкретним релізом.",
    tasks: [
      "Чим анотований тег відрізняється від легкого і який з них обирають для релізів?",
      "Чому тег не потрібно переміщувати після публікації й як відправити тег на сервер?",
    ],
  },
  {
    t: "git cherry-pick",
    ch: "Stash, теги, rebase і пошук помилок",
    easy: "Cherry-pick — це «зірвати вишню»: взяти один конкретний коміт з іншої гілки й повторити його зміни в поточній. Корисно, коли потрібне лише одне виправлення, а не вся гілка.",
    p: [
      "Злиття переносить усі коміти гілки, але іноді потрібен лише один. Наприклад, виправлення помилки зробили в <code>main</code>, а воно потрібне ще й у гілці релізу <code>release-1.0</code>, куди решту змін переносити не можна. Команда <code>git cherry-pick ХЕШ</code> бере зміни вказаного коміту й створює в поточній гілці <b>новий коміт</b> із тим самим повідомленням і автором.",
      "Новий коміт має інший хеш, бо інший батько й, можливо, інша дата. Git не пам'ятає, що це «копія», тож після пізнішого злиття гілок зміна може з'явитись двічі, хоч зазвичай Git розуміє збіг і конфліктів не створює. Щоб залишити слід, додайте параметр <code>-x</code>: у повідомлення допишеться рядок «(cherry picked from commit …)» із хешем оригіналу.",
      "Можна переносити кілька комітів: <code>git cherry-pick A B C</code> по черзі, або діапазон <code>git cherry-pick A..B</code> (коміти після A включно з B). Параметр <code>-n</code> (<code>--no-commit</code>) застосовує зміни до робочої папки й індексу, але не комітить, що зручно, коли треба поєднати кілька виправлень в один коміт. Для merge-коміту потрібен <code>-m 1</code>, як і в revert.",
      "Якщо зміни не накладаються чисто, виникає конфлікт, як при злитті. Cherry-pick зупиняється й чекає. Розв'яжіть конфлікт у файлах, виконайте <code>git add</code>, потім <code>git cherry-pick --continue</code>. Передумали: <code>git cherry-pick --abort</code> повертає стан до початку. Скипнути поточний коміт при перенесенні кількох: <code>--skip</code>.",
      "Типові сценарії: перенесення гарячого виправлення (hotfix) у стабільні гілки; витягання одного корисного коміту з експериментальної гілки, що не готова до злиття; повернення коміту, який випадково створили не в тій гілці. Для останнього: cherry-pick у потрібну гілку й reset у неправильній, що ми розбирали в практикумі. Так само переносять і коміти між гілками різних версій продукту.",
      "Не зловживайте. Часте перенесення комітів між гілками створює дублікати в історії й ускладнює розуміння, де яка зміна. Якщо ви постійно беретесь за cherry-pick, можливо, гілки треба розділити інакше або злити. Це інструмент для винятків: точкових виправлень, а не повсякденного обміну змінами. Якщо вам доводиться переносити багато комітів, радше зливайте гілки цілком.",
      "Щоб знайти потрібний коміт, використовуйте <code>git log --oneline гілка</code> або пошук за повідомленням (<code>--grep</code>). Перед перенесенням огляньте його через <code>git show</code>, щоб переконатись, що він не залежить від інших комітів. Якщо залежить, cherry-pick дасть конфлікт або зламаний стан, і доведеться переносити кілька комітів по порядку.",
    ],
    code: [
      sh`#!/usr/bin/env bash
# Перенести одне виправлення з main у гілку релізу
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git branch release
echo 2 > a.txt && git add a.txt && git commit -q -m "Нова функція"
echo 3 > fix.txt && git add fix.txt && git commit -q -m "Виправ помилку"
fix=$(git rev-parse HEAD)
git switch -q release
git cherry-pick "$fix" > /dev/null
git log --format=%s
ls`,
      sh`#!/usr/bin/env bash
# -x лишає посилання на оригінальний коміт у повідомленні
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git branch release
echo 3 > fix.txt && git add fix.txt && git commit -q -m "Виправ помилку"
fix=$(git rev-parse HEAD)
git switch -q release
git cherry-pick -x "$fix" > /dev/null
git log -1 --format=%b | grep -c 'cherry picked from commit'`,
      sh`#!/usr/bin/env bash
# Конфлікт cherry-pick: abort повертає все як було
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo "рядок" > f.txt && git add f.txt && git commit -q -m "Основа"
git branch release
echo "версія main" > f.txt && git commit -q -am "Зміна в main"
pick=$(git rev-parse HEAD)
git switch -q release
echo "версія release" > f.txt && git commit -q -am "Зміна в release"
git cherry-pick "$pick" > /dev/null 2>&1 || echo "конфлікт"
git cherry-pick --abort
git status --short | wc -l
cat f.txt`,
      sh`#!/usr/bin/env bash
# аварія: cherry-pick неіснуючого коміту, код 128
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git cherry-pick 0123456789abcdef0123456789abcdef01234567`,
    ],
    note: "git cherry-pick ХЕШ повторює зміни одного коміту в поточній гілці як новий коміт. -x залишає посилання на оригінал, -n лише застосовує зміни, а конфлікти розв'язують через --continue або --abort. Інструмент для винятків, а не щоденний обмін.",
    work: "Гаряче виправлення, зроблене в main, переносять cherry-pick у гілки підтримуваних релізів. Параметр -x допомагає потім знайти, звідки з'явився коміт, а перед перенесенням перевіряють, чи коміт не залежить від інших.",
    tasks: [
      "Що створює git cherry-pick і чому новий коміт має інший хеш?",
      "Що робить параметр -x і як діяти при конфлікті під час cherry-pick?",
    ],
  },
  {
    t: "git bisect: пошук коміту з помилкою",
    ch: "Stash, теги, rebase і пошук помилок",
    easy: "Помилка з'явилась десь серед сотні комітів, а коли саме, невідомо. Bisect шукає «двійковим пошуком»: розбиває історію навпіл і просить вас сказати, у якій половині ще добре. За кілька кроків винний коміт знайдено.",
    p: [
      "Уявіть: вчора все працювало, а сьогодні ні, і між «вчора» та «сьогодні» сорок комітів. Перевіряти їх по одному довго. <code>git bisect</code> застосовує <b>двійковий пошук</b>: ви називаєте один «поганий» і один «хороший» коміт, Git вибирає коміт посередині, ви перевіряєте його і кажете good чи bad, і діапазон скорочується вдвічі. Для сорока комітів вистачить п'яти-шести кроків.",
      "Робота починається з <code>git bisect start</code>, далі <code>git bisect bad</code> (поточний коміт поганий, якщо ви на ньому) і <code>git bisect good ХЕШ</code> для відомого хорошого. Можна одним рядком: <code>git bisect start BAD GOOD</code>. Git перемикає робочу папку (у стані detached HEAD) на середній коміт. Ви запускаєте програму чи тест і повідомляєте результат: <code>git bisect good</code> або <code>git bisect bad</code>.",
      "Після кожної відповіді Git перемикається на наступний коміт. Коли діапазон звужується до одного, Git пише «ХЕШ is the first bad commit» і показує його повідомлення та автора. Це і є коміт, який <i>вніс</i> помилку, причому перший такий. Звідти ви читаєте <code>git show</code> і розумієте причину. Результат також зберігається в посиланні <code>refs/bisect/bad</code>.",
      "По завершенню (або коли передумали) обов'язково виконайте <code>git bisect reset</code>: вона повертає вас на гілку, з якої починали. Без цього ви лишитесь у відв'язаному стані посеред історії. Якщо ви помилилися з відповіддю, <code>git bisect log</code> покаже всі кроки, а <code>git bisect replay</code> дозволяє відтворити їх із виправленням. Коміт, який неможливо перевірити (не збирається), пропускають: <code>git bisect skip</code>.",
      "Умови успіху. Помилка має відтворюватись надійно, а «хороший» коміт має справді бути хорошим: інакше пошук зведе до неправильного місця. Бажано, щоб коміти в історії збирались і запускались кожен окремо (охайна історія з атомарними комітами пошук суттєво полегшує). Великі «різне» коміти знаходяться, але лише вказують на велику зміну, а не на конкретну причину.",
      "У другій частині глави ми автоматизуємо пошук командою <code>git bisect run</code>, яка сама запускає перевірку на кожному кроці. Це особливо ефективно, коли помилку можна виявити тестом або скриптом: тоді весь пошук виконується без вашої участі за секунди, навіть для тисяч комітів.",
      "Bisect — один із найпотужніших прийомів налагодження в Git, але про нього часто забувають. Згадуйте про нього, коли формулюєте питання «а коли це зламалось?». Це швидше й надійніше, ніж гортати історію очима, адже ви залучаєте математику замість інтуїції й гарантовано знаходите першу зламану версію.",
    ],
    code: [
      sh`#!/usr/bin/env bash
# Ручний bisect: помилка з'явилась у 5-му коміті з 8
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
for i in 1 2 3 4 5 6 7 8; do
  echo "$i" > f.txt
  [ "$i" -ge 5 ] && echo bug > bug.txt
  git add -A
  git commit -q -m "Коміт $i"
done
git bisect start HEAD HEAD~7 > /dev/null
for step in 1 2 3 4 5; do
  if [ -f bug.txt ]; then out=$(git bisect bad); else out=$(git bisect good); fi
  case "$out" in *"first bad commit"*) break ;; esac
done
git log -1 --format=%s refs/bisect/bad
git bisect reset > /dev/null 2>&1
git branch --show-current`,
      sh`#!/usr/bin/env bash
# bisect log показує всі відповіді; skip пропускає коміт, який не перевірити
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
for i in 1 2 3 4; do echo "$i" > f.txt; [ "$i" -ge 3 ] && echo bug > bug.txt; git add -A; git commit -q -m "Коміт $i"; done
git bisect start HEAD HEAD~3 > /dev/null
git bisect log | grep -c '^git bisect'
git bisect reset > /dev/null 2>&1`,
      sh`#!/usr/bin/env bash
# Після bisect reset ми знову на своїй гілці
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
for i in 1 2 3; do echo "$i" > f.txt; git add f.txt; git commit -q -m "Коміт $i"; done
git bisect start HEAD HEAD~2 > /dev/null
git branch --show-current | wc -l
git bisect reset > /dev/null 2>&1
git branch --show-current`,
      sh`#!/usr/bin/env bash
# аварія: «хороший» коміт не може бути новішим за «поганий» (код 1 або 128)
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
for i in 1 2 3; do echo "$i" > f.txt; git add f.txt; git commit -q -m "Коміт $i"; done
git bisect start HEAD~2 HEAD
git bisect good`,
    ],
    note: "git bisect start BAD GOOD шукає двійковим пошуком перший поганий коміт: після кожної перевірки відповідайте good, bad або skip. Наприкінці обов'язково виконайте git bisect reset, щоб повернутись на свою гілку.",
    work: "Коли тест, що вчора проходив, сьогодні падає, bisect знаходить зламаний коміт за кілька кроків навіть серед сотень. Охайна історія з атомарними комітами робить такий пошук точним і дешевим.",
    tasks: [
      "Як працює git bisect і чому вистачає кількох кроків навіть для великої історії?",
      "Що треба виконати після завершення пошуку і для чого потрібен bisect skip?",
    ],
  },
  {
    t: "rebase: переносимо гілку на main",
    ch: "Stash, теги, rebase і пошук помилок",
    easy: "Merge зшиває дві історії, а rebase «переклеює» ваші коміти поверх свіжого main, ніби ви почали роботу щойно. Результат — рівна лінія без вузлів злиття, але ціна — переписані коміти.",
    p: [
      "Гілка feature відгалужилась від main кілька днів тому, а тим часом main пішла вперед. Щоб гілка включала свіжий код, її можна злити з main (merge-коміт) або виконати <b>rebase</b>. Команда <code>git rebase main</code> у гілці feature бере всі коміти гілки (від спільного предка), відкладає їх, переміщує вказівник гілки на кінчик main і по одному <i>повторно застосовує</i> ваші коміти поверх нього.",
      "Результат: історія виглядає так, ніби ви створили feature від найновішого main. Графа з ромбом немає, а лише пряма лінія: усі коміти main, а над ними коміти feature. Далі злиття feature в main стає простим перемотуванням (fast-forward), а історія лишається лінійною й читається як журнал. Саме тому rebase люблять команди, що цінують чисту історію.",
      "Головний нюанс: коміти, що переносяться, <b>створюються заново</b>. Вони мають ті самі зміни й повідомлення, але інших батьків, отже інші хеші. Старі коміти нікуди не діваються (reflog пам'ятає), але гілка тепер вказує на нові. Тому rebase — операція <i>переписування історії</i>, і всі застереження про amend та reset працюють і тут.",
      "Поширена команда в щоденній роботі — оновити свою гілку перед pull request-ом: <code>git fetch</code>, потім <code>git rebase origin/main</code> (або <code>git pull --rebase</code>). Так ваші коміти опиняються поверх актуального main, конфлікти (якщо вони є) розв'язуються на вашому боці, а рев'юер бачить лише вашу роботу без сторонніх вузлів злиття.",
      "Після rebase гілка feature відрізняється від серверної версії (якщо ви її вже відправляли), тому звичайний push буде відхилено: потрібен <code>git push --force-with-lease</code>. Для ще не відправлених гілок це не проблема. Саме тому rebase роблять, поки гілка лишається особистою: працюєте в ній самі й можете безпечно переписувати.",
      "Порівнюючи з merge: merge зберігає <i>правдиву</i> історію (що, де і коли зливали) ціною вузлів злиття, rebase дає <i>охайну</i> лінійну ціною переписування. Жодне не «краще»: команди вибирають за смаком і політикою. Мудрий компроміс — rebase для оновлення особистих гілок, merge (або squash) для впровадження їх у main.",
      "Скасувати rebase легко, поки він не завершений: <code>git rebase --abort</code>. Якщо вже завершений і ви шкодуєте, reflog допоможе: знайдіть стан до rebase (запис «rebase (start)» або попередній) і виконайте <code>git reset --hard HEAD@{N}</code>. Також Git зберігає старий кінчик у <code>ORIG_HEAD</code>, тож <code>git reset --hard ORIG_HEAD</code> часто повертає все назад одразу.",
    ],
    code: [
      sh`#!/usr/bin/env bash
# rebase: коміти feature переходять поверх свіжого main, історія лінійна
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature
echo 2 > a.txt && git add a.txt && git commit -q -m "feature: крок 1"
echo 3 > b.txt && git add b.txt && git commit -q -m "feature: крок 2"
git switch -q main
echo 4 > c.txt && git add c.txt && git commit -q -m "main: крок"
git switch -q feature
git rebase -q main
git log --format=%s
git rev-list --merges --count HEAD`,
      sh`#!/usr/bin/env bash
# Після rebase злиття в main — просте перемотування
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature
echo 2 > a.txt && git add a.txt && git commit -q -m "Функція"
git switch -q main
echo 4 > c.txt && git add c.txt && git commit -q -m "main: крок"
git switch -q feature
git rebase -q main
git switch -q main
git merge --ff-only -q feature
git log --format=%s`,
      sh`#!/usr/bin/env bash
# Хеші після rebase змінюються, ORIG_HEAD пам'ятає старий кінчик
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature
echo 2 > a.txt && git add a.txt && git commit -q -m "Функція"
before=$(git rev-parse HEAD)
git switch -q main
echo 4 > c.txt && git add c.txt && git commit -q -m "main: крок"
git switch -q feature
git rebase -q main
[ "$before" != "$(git rev-parse HEAD)" ] && echo "хеш змінився"
[ "$before" = "$(git rev-parse ORIG_HEAD)" ] && echo "ORIG_HEAD пам'ятає старий"`,
      sh`#!/usr/bin/env bash
# аварія: rebase на неіснуючу гілку, код 128
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature
git rebase нема-такої-гілки`,
    ],
    note: "git rebase main повторно застосовує коміти гілки поверх свіжого main і робить історію лінійною. Коміти створюються заново з іншими хешами, тож після відправленої гілки потрібен --force-with-lease, а скасувати можна через --abort або ORIG_HEAD.",
    work: "Перед pull request-ом розробники роблять fetch і rebase origin/main, щоб їхні коміти лежали поверх актуального коду, а конфлікти були розв'язані на їхньому боці. У результаті злиття в main зводиться до перемотування.",
    tasks: [
      "Що відбувається з комітами гілки під час git rebase main і чому їхні хеші змінюються?",
      "У чому різниця між оновленням гілки через merge та через rebase?",
    ],
  },
  {
    t: "Конфлікти під час rebase і золоте правило",
    ch: "Stash, теги, rebase і пошук помилок",
    easy: "Rebase повторює ваші коміти по одному, тому конфлікт може виникнути на будь-якому з них. Git зупиняється, ви розв'язуєте, і rebase йде далі. А золоте правило каже, коли rebase застосовувати категорично не можна.",
    p: [
      "Під час rebase Git по черзі «відтворює» ваші коміти поверх нової бази. Якщо коміт змінює ті самі рядки, що й коміти бази, виникає конфлікт, і rebase <b>зупиняється</b> на цьому коміті, повідомляючи «CONFLICT» і «Could not apply …». Статус у цей момент показує «rebase in progress», а файли з конфліктом позначені <code>UU</code>, так само як при злитті.",
      "Розв'язання схоже на злиття, але завершення інше. Відредагуйте файл, прибравши маркери, виконайте <code>git add файл</code>, а потім <code>git rebase --continue</code> (замість commit). Git застосує наступний коміт і зупиниться знову, якщо виникне новий конфлікт. Так буває кілька разів за один rebase: кожен коміт гілки, що конфліктує, потребує окремого розв'язання.",
      "Якщо розібратись не вдається, ви завжди можете повернутись: <code>git rebase --abort</code> відновлює гілку до стану перед початком rebase, ніби нічого не було. Є й <code>git rebase --skip</code>: пропускає поточний коміт повністю (його зміни не потраплять у результат), що доречно, коли коміт став непотрібним, бо ту саму зміну вже зробили в базі.",
      "Увага на термінологію. Під час rebase слова <b>ours</b> і <b>theirs</b> мають зворотний сенс порівняно зі злиттям: «ours» — це база (гілка, поверх якої ви переносите, наприклад main), а «theirs» — ваш коміт, який зараз застосовується. Тому <code>git checkout --theirs файл</code> під час rebase бере вашу версію. Через це легко помилитись, тож перевіряйте результат, а не покладайтесь на пам'ять про терміни.",
      "Тепер про <b>золоте правило rebase</b>: <i>ніколи не робіть rebase комітів, які вже відправлені на спільний сервер і на які могли спертись інші</i>. Rebase створює нові коміти замість старих. Якщо колега вже взяв старі, то його історія і ваша розійдуться: у нього «ваші» старі коміти, у вас нові копії. Наступний pull змішає обидві версії, і з'являться дублікати та страшні конфлікти.",
      "Звідси практична політика. Переписуйте (rebase, amend, squash) лише <b>власні</b> гілки, що ще не злиті й над якими ніхто, крім вас, не працює; після цього відправляйте їх через <code>--force-with-lease</code>. Спільні гілки (main, develop) і гілки, у яких працює команда, переписувати не можна. У таких випадках використовуйте merge та revert, що лише додають історію.",
      "Корисна комбінація: <code>git pull --rebase</code> (а також налаштування <code>pull.rebase true</code>) під час оновлення переносить ваші локальні, ще не відправлені коміти поверх чужих, що дає лінійну історію без зайвих merge-комітів. Це безпечне застосування rebase, адже переписуються лише ваші невідправлені коміти, а чужі лишаються недоторканими.",
    ],
    code: [
      sh`#!/usr/bin/env bash
# Конфлікт у rebase: розв'язуємо, add, rebase --continue
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo "привіт" > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature
echo "з feature" > f.txt && git commit -q -am "Зміна у feature"
git switch -q main
echo "з main" > f.txt && git commit -q -am "Зміна у main"
git switch -q feature
git rebase main > /dev/null 2>&1 || true
git status --short
printf 'з main і з feature\n' > f.txt
git add f.txt
GIT_EDITOR=true git rebase --continue > /dev/null 2>&1
git log --format=%s
cat f.txt`,
      sh`#!/usr/bin/env bash
# rebase --abort повертає гілку як була
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo "привіт" > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature
echo "з feature" > f.txt && git commit -q -am "Зміна у feature"
git switch -q main
echo "з main" > f.txt && git commit -q -am "Зміна у main"
git switch -q feature
git rebase main > /dev/null 2>&1 || true
git rebase --abort
git log --format=%s
cat f.txt`,
      sh`#!/usr/bin/env bash
# --skip відкидає коміт, що став зайвим
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo "привіт" > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature
echo "виправлення" > f.txt && git commit -q -am "Виправлення у feature"
git switch -q main
echo "інше виправлення" > f.txt && git commit -q -am "Виправлення у main"
git switch -q feature
git rebase main > /dev/null 2>&1 || true
git rebase --skip > /dev/null 2>&1
git log --format=%s
git branch --show-current`,
      sh`#!/usr/bin/env bash
# аварія: конфлікт зупиняє rebase, код 1
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo "привіт" > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature
echo "з feature" > f.txt && git commit -q -am "Зміна у feature"
git switch -q main
echo "з main" > f.txt && git commit -q -am "Зміна у main"
git switch -q feature
git rebase main`,
    ],
    note: "Конфлікт під час rebase розв'язують як зазвичай, але завершують через git add і git rebase --continue (або --abort чи --skip). Золоте правило: не переписуйте відправлені й спільні коміти, rebase лише для власних гілок.",
    work: "git pull --rebase і rebase origin/main перед pull request-ом — щоденні безпечні застосування. Але rebase спільної гілки команда забороняє правилами сервера, бо він створює дублікати комітів і складні конфлікти.",
    tasks: [
      "Як завершити rebase після розв'язання конфлікту й що означають --abort та --skip?",
      "Сформулюйте золоте правило rebase і поясніть, чому порушення створює проблеми колегам.",
    ],
  },
  {
    t: "rebase -i: reword, squash і порядок комітів",
    ch: "Stash, теги, rebase і пошук помилок",
    easy: "Інтерактивний rebase — редактор історії. Ви бачите список останніх комітів і для кожного кажете: залишити, перейменувати, склеїти з попереднім, перемістити чи викинути. Так чорновий журнал перетворюється на охайну розповідь.",
    p: [
      "Команда <code>git rebase -i БАЗА</code> (<code>--interactive</code>) відкриває редактор зі списком усіх комітів після бази, <b>від найстарішого до найновішого</b> (протилежно до log). Кожен рядок має вигляд «команда хеш тема». Ви змінюєте слово на початку, зберігаєте файл, і Git виконує план. Найчастіше база — <code>HEAD~N</code>: «останні N комітів». Для нашого прикладу <code>git rebase -i HEAD~3</code>.",
      "Основні команди. <code>pick</code> залишає коміт як є. <code>reword</code> залишає зміни, але дозволяє виправити повідомлення (Git відкриє редактор ще раз). <code>squash</code> зливає коміт із попереднім у один, об'єднавши повідомлення (редактор відкриється для редагування). <code>fixup</code> робить те саме, але відкидає повідомлення. <code>drop</code> видаляє коміт цілком. Є також <code>edit</code>: зупинитись на коміті, щоб змінити його вміст.",
      "Порядок комітів змінюють простим переміщенням рядків у редакторі: Git застосує їх у новому порядку. Це зручно, якщо дві пов'язані зміни опинились далеко одна від одної. Але переставляйте обережно: якщо коміт залежить від попереднього, виникнуть конфлікти. Якщо видалити рядок зовсім, коміт теж зникне, як при <code>drop</code>; сучасний Git у такому разі попереджає.",
      "У скриптах і завданнях редактор замінюють змінними середовища. <code>GIT_SEQUENCE_EDITOR</code> задає програму, що редагує <i>список команд</i>, а <code>GIT_EDITOR</code> — програму для редагування <i>повідомлень</i>. Наприклад, <code>GIT_SEQUENCE_EDITOR=\"sed -i '2,3s/^pick/squash/'\"</code> перетворить другий і третій рядки на squash, а <code>GIT_EDITOR=true</code> прийме повідомлення без змін. Так само ви автоматизуєте rebase у власних сценаріях.",
      "Типове застосування: перед відкриттям pull request-а ви маєте десять чернеткових комітів («WIP», «ще правка»). Виконуєте <code>git rebase -i main</code>, склеюєте їх у два-три осмислені (squash або fixup), виправляєте повідомлення (reword) і викидаєте зайве (drop). Рев'юеру тепер зрозуміло, що відбувалося, а <code>git log</code> проєкту лишається корисним.",
      "Якщо під час rebase виникає конфлікт, процес зупиняється, і ви діятимете як у попередньому уроці: розв'язати, <code>git add</code>, <code>git rebase --continue</code>. Передумали — <code>git rebase --abort</code> повертає все. Якщо вже завершили, але результат не влаштовує, reflog допоможе повернути стан до початку rebase.",
      "Золоте правило тут теж діє: інтерактивний rebase переписує історію, тож застосовуйте його до комітів, які ще не відправлені (або лише до своїх гілок із force-with-lease). Не чіпайте опублікованих спільних комітів. Користуючись цим інструментом обачно, ви тримаєте історію в тому вигляді, в якому її приємно читати майбутнім колегам і собі.",
    ],
    code: [
      sh`#!/usr/bin/env bash
# squash: склеїти другий і третій коміти з першим
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 0 > f.txt && git add f.txt && git commit -q -m "Основа"
echo 1 > a.txt && git add a.txt && git commit -q -m "Функція: початок"
echo 2 > b.txt && git add b.txt && git commit -q -m "WIP"
echo 3 > c.txt && git add c.txt && git commit -q -m "Ще правка"
GIT_SEQUENCE_EDITOR="sed -i '2,3s/^pick/squash/'" GIT_EDITOR=true git rebase -q -i HEAD~3 > /dev/null
git log --format=%s
ls`,
      sh`#!/usr/bin/env bash
# Змінити порядок: поміняти місцями два коміти
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 0 > f.txt && git add f.txt && git commit -q -m "Основа"
echo 1 > a.txt && git add a.txt && git commit -q -m "Перший"
echo 2 > b.txt && git add b.txt && git commit -q -m "Другий"
GIT_SEQUENCE_EDITOR="sed -i '1{h;d};2{G}'" git rebase -q -i HEAD~2
git log --format=%s`,
      sh`#!/usr/bin/env bash
# reword: виправити повідомлення давнішого коміту
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 0 > f.txt && git add f.txt && git commit -q -m "Основа"
echo 1 > a.txt && git add a.txt && git commit -q -m "допис"
echo 2 > b.txt && git add b.txt && git commit -q -m "Другий"
GIT_SEQUENCE_EDITOR="sed -i '1s/^pick/reword/'" GIT_EDITOR="sed -i '1s/.*/Додай файл a.txt/'" git rebase -q -i HEAD~2
git log --format=%s`,
      sh`#!/usr/bin/env bash
# аварія: база за межами історії, код 128
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Один"
echo 2 > g.txt && git add g.txt && git commit -q -m "Два"
git rebase -i HEAD~5`,
    ],
    note: "git rebase -i HEAD~N відкриває список комітів від старого до нового: pick, reword, squash, fixup, drop та edit керують ними, а перестановка рядків змінює порядок. У скриптах редактори замінюють через GIT_SEQUENCE_EDITOR і GIT_EDITOR.",
    work: "Перед pull request-ом розробники склеюють чорнові коміти й виправляють повідомлення через rebase -i, щоб історія читалась як розповідь. Робити це можна лише з невідправленими або особистими гілками, а рев'юер отримає охайну розповідь замість гори чернеток.",
    tasks: [
      "Що роблять команди pick, reword, squash, fixup та drop в інтерактивному rebase?",
      "Яку роль відіграють GIT_SEQUENCE_EDITOR і GIT_EDITOR та навіщо вони потрібні в скриптах?",
    ],
  },
  {
    t: "fixup і autosquash",
    ch: "Stash, теги, rebase і пошук помилок",
    adv: true,
    easy: "Помітили помилку в коміті, зробленому три коміти тому? Створіть виправний коміт-«прилипку» з мітками fixup, і при rebase з autosquash Git сам приклеїть його куди треба, без ручного редагування списку.",
    p: [
      "Часто виправлення стосується не останнього коміту, а давнішого: ви закомітили функцію, зробили ще два коміти, а тоді знайшли дрібну помилку в першому. Amend тут не допоможе, бо він змінює лише останній. Класичне рішення — інтерактивний rebase із перестановкою й <code>fixup</code>, але це кілька ручних дій. Autosquash автоматизує їх.",
      "Команда <code>git commit --fixup=ХЕШ</code> створює спеціальний коміт із повідомленням <code>fixup! тема-оригіналу</code>, у який потрапляє зміна з індексу. Вона нічого не склеює одразу, лише робить позначку, до якого коміту цей відноситься. Схожа команда <code>git commit --squash=ХЕШ</code> створює <code>squash! …</code>, що при склеюванні дозволить відредагувати повідомлення.",
      "Склеювання виконує <code>git rebase -i --autosquash БАЗА</code>. Git аналізує повідомлення, шукає серед комітів оригінал для кожного <code>fixup!</code> чи <code>squash!</code>, автоматично переставляє такі коміти одразу за оригіналом і ставить їм команду fixup або squash. Вам лишається зберегти список без змін (у скриптах <code>GIT_SEQUENCE_EDITOR=true</code>).",
      "Щоб не писати <code>--autosquash</code> щоразу, увімкніть налаштування <code>git config --global rebase.autoSquash true</code>: тоді інтерактивний rebase завжди переставляє fixup-коміти сам. Багато хто комбінує це з аліасом, що створює fixup-коміт для вибраного хеша. Так виправлення старих комітів стає мало не повсякденною дією, а не складною процедурою.",
      "Робочий цикл виглядає так. Знайшли помилку в давнішому коміті: виправили файл, <code>git add</code>, <code>git commit --fixup=ХЕШ</code> (хеш беріть із <code>git log --oneline</code>). Продовжуєте роботу. Перед відправленням чи pull request-ом виконуєте <code>git rebase -i --autosquash main</code>, і всі виправлення вливаються у свої оригінали. Історія лишається охайною, а ви не втрачали ритму роботи й не відволікались на ручне редагування списків під час розробки.",
      "Новіші версії Git розширюють ідею: <code>--fixup=amend:ХЕШ</code> і <code>--fixup=reword:ХЕШ</code> дозволяють виправляти ще й повідомлення цілого коміту. Але базового fixup достатньо в переважній більшості випадків. Головне пам'ятати, що це все ще переписування історії, тож застосовуйте його до невідправлених або особистих гілок. Для спільних гілок виправляйте помилки новим звичайним комітом.",
      "Конфлікти можливі й тут: якщо виправлення зачіпає рядки, які змінили проміжні коміти, при autosquash Git зупиниться, і ви розв'яжете конфлікт звичним способом. Після завершення перегляньте <code>git log</code> й <code>git diff ORIG_HEAD</code>: різниці між станом до і після бути не повинно, змінюється лише розкладка комітів.",
    ],
    code: [
      sh`#!/usr/bin/env bash
# fixup-коміт до давнішого коміту й autosquash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 0 > f.txt && git add f.txt && git commit -q -m "Основа"
echo 1 > a.txt && git add a.txt && git commit -q -m "Функція A"
echo 2 > b.txt && git add b.txt && git commit -q -m "Функція B"
echo "помилка" > a.txt && git add a.txt
git commit -q --fixup=HEAD~1
git log --format=%s
GIT_SEQUENCE_EDITOR=true git rebase -q -i --autosquash HEAD~3
git log --format=%s
cat a.txt`,
      sh`#!/usr/bin/env bash
# rebase.autoSquash лишає --autosquash у минулому
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
git config rebase.autoSquash true
echo 0 > f.txt && git add f.txt && git commit -q -m "Основа"
echo 1 > a.txt && git add a.txt && git commit -q -m "Функція A"
echo 2 > b.txt && git add b.txt && git commit -q -m "Функція B"
echo "виправлено" > a.txt && git add a.txt
git commit -q --fixup=HEAD~1
GIT_SEQUENCE_EDITOR=true git rebase -q -i HEAD~3
git log --format=%s`,
      sh`#!/usr/bin/env bash
# squash! дозволяє змінити повідомлення при склеюванні
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 0 > f.txt && git add f.txt && git commit -q -m "Основа"
echo 1 > a.txt && git add a.txt && git commit -q -m "Функція A"
echo 2 >> a.txt && git add a.txt
git commit -q --squash=HEAD
git log -1 --format=%s`,
      sh`#!/usr/bin/env bash
# аварія: fixup на неіснуючий коміт, код 128
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
echo 2 >> f.txt && git add f.txt
git commit --fixup=0123456789abcdef0123456789abcdef01234567`,
    ],
    note: "git commit --fixup=ХЕШ створює коміт «fixup! …», а git rebase -i --autosquash сам приклеює його до оригіналу. Увімкніть rebase.autoSquash, щоб не писати параметр. Це переписування історії, тож лише для невідправлених комітів.",
    work: "Розробники фіксують дрібні виправлення давніх комітів через --fixup і склеюють усе одним rebase --autosquash перед pull request-ом. Так історія лишається охайною без ручного редагування списків, а робота не переривається.",
    tasks: [
      "Що створює git commit --fixup=ХЕШ і як autosquash використовує повідомлення такого коміту?",
      "Навіщо налаштування rebase.autoSquash і в яких гілках можна безпечно застосовувати fixup-склеювання?",
    ],
  },
  {
    t: "rebase --onto",
    ch: "Stash, теги, rebase і пошук помилок",
    adv: true,
    easy: "Звичайний rebase переносить гілку на кінчик іншої. Форма --onto дозволяє точніше: «візьми ці коміти від сюди до сюди й пересади туди». Так переносять частину гілки або вирізають коміти з середини.",
    p: [
      "Повна форма команди — <code>git rebase --onto НОВА_БАЗА СТАРА_БАЗА ГІЛКА</code>. Вона бере коміти гілки, яких немає у СТАРІЙ_БАЗІ (тобто «від старої бази до кінчика гілки»), і повторно застосовує їх поверх НОВОЇ_БАЗИ. Звичайний <code>git rebase main</code> є окремим випадком, де нова й стара бази збігаються.",
      "Класичний сценарій — <b>ланцюжок гілок</b>. Ви створили <code>feature-a</code> від main, а <code>feature-b</code> уже від <code>feature-a</code> (бо друга задача спиралась на першу). Потім <code>feature-a</code> злили в main (з squash), і її коміти перестали існувати в тому ж вигляді. Тепер <code>feature-b</code> несе в собі «старі» коміти a. Щоб перенести лише власні коміти b на main: <code>git rebase --onto main feature-a feature-b</code>.",
      "Інший сценарій — <b>вирізати коміти з середини</b>. Є історія C1, C2, C3, C4, і коміти C2 та C3 треба викинути, зберігши C4. Команда <code>git rebase --onto C1 C3</code> (на гілці з кінчиком C4) візьме коміти після C3 (тобто C4) і пересадить їх на C1. Результат: C1 і C4, а середина зникла. Це тонша альтернатива інтерактивному rebase з drop.",
      "Третій сценарій — <b>змінити базу гілки</b>: ви почали роботу від <code>develop</code>, а виявилось, що треба від <code>main</code>. Виконайте <code>git rebase --onto main develop моя-гілка</code>. Git візьме лише ваші коміти (ті, що після develop) і перенесе на main. Без --onto звичайний rebase main потягнув би за собою і чужі коміти з develop.",
      "Як думати про параметри? Уявіть «ножиці»: стара база — місце розрізу (все до неї лишається позаду), гілка — що вирізаємо, нова база — куди приклеюємо. Якщо ГІЛКУ не вказати, береться поточна. Перед виконанням корисно перевірити, що саме переноситься: <code>git log СТАРА_БАЗА..ГІЛКА --oneline</code> покаже точний список комітів.",
      "Як і будь-який rebase, команда створює нові коміти з новими хешами й може викликати конфлікти. Розв'язуються вони звично (<code>add</code>, <code>--continue</code>), а перервати можна через <code>--abort</code>. Золоте правило діє: не застосовуйте --onto до комітів, на які вже спираються інші люди, і, як завжди, пам'ятайте про reflog як страховку.",
      "--onto не потрібен щодня, але в ситуаціях із ланцюжками гілок він єдиний чистий вихід, а без нього доводиться вдаватися до cherry-pick кожного коміту. Запам'ятайте формулу «нова база, стара база, гілка» і завжди перевіряйте діапазон через <code>log</code>: це робить команду передбачуваною.",
    ],
    code: [
      sh`#!/usr/bin/env bash
# Ланцюжок гілок: переносимо feature-b із feature-a на main
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 0 > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature-a
echo 1 > a.txt && git add a.txt && git commit -q -m "A: крок"
git switch -q -c feature-b
echo 2 > b.txt && git add b.txt && git commit -q -m "B: крок"
git switch -q main
git rebase -q --onto main feature-a feature-b 2> /dev/null || git rebase -q --onto main feature-a feature-b
git log --format=%s main..feature-b
git log --format=%s feature-b`,
      sh`#!/usr/bin/env bash
# Вирізати два коміти з середини історії
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
for i in 1 2 3 4; do echo "$i" > "f$i.txt"; git add -A; git commit -q -m "C$i"; done
git rebase -q --onto HEAD~3 HEAD~1
git log --format=%s
ls`,
      sh`#!/usr/bin/env bash
# Змінити базу гілки з develop на main
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 0 > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c develop
echo 1 > d.txt && git add d.txt && git commit -q -m "develop: чужа робота"
git switch -q -c my-work
echo 2 > m.txt && git add m.txt && git commit -q -m "Моя робота"
git rebase -q --onto main develop my-work
git log --format=%s
ls`,
      sh`#!/usr/bin/env bash
# аварія: стара база --onto не існує, код 128
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 0 > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature
git rebase --onto main нема-такої-бази feature`,
    ],
    note: "git rebase --onto НОВА СТАРА ГІЛКА переносить лише коміти після СТАРОЇ бази на НОВУ. Це розв'язує ланцюжки гілок, вирізання комітів із середини та зміну бази. Перед виконанням перевіряйте діапазон через git log СТАРА..ГІЛКА.",
    work: "Коли feature-a злили зі squash, а feature-b лишилась поверх її старих комітів, rebase --onto main feature-a feature-b чисто пересаджує тільки власні коміти. Без нього довелося б вручну cherry-pick-ати кожен коміт.",
    tasks: [
      "Що означає кожен із трьох аргументів у git rebase --onto НОВА СТАРА ГІЛКА?",
      "У яких двох ситуаціях rebase --onto зручніший за звичайний rebase або cherry-pick?",
    ],
  },
  {
    t: "Автоматизація: bisect run і rebase --exec",
    ch: "Stash, теги, rebase і пошук помилок",
    adv: true,
    easy: "Двійковий пошук і чистка історії можна довірити скрипту. Bisect run сам запускає перевірку на кожному кроці, а rebase --exec перевіряє кожен коміт серії. Ви лише отримуєте готову відповідь.",
    p: [
      "Ручний bisect вимагає на кожному кроці запустити програму й відповісти good чи bad. Команда <code>git bisect run КОМАНДА</code> робить це автоматично: Git запускає вашу команду на кожному кроці й вирішує за <b>кодом завершення</b>. Код 0 означає «добре», коди 1–124 і 126–127 «погано», код 125 — «пропустити цей коміт» (його неможливо перевірити, наприклад, не збирається), а коди від 128 зупиняють пошук помилкою.",
      "Типовий скрипт-перевірка: збірка і запуск тесту. Якщо тест падає, він повертає ненульовий код, і Git вважає коміт поганим. Для пошуку нетривіальної помилки напишіть невеличкий скрипт, що відтворює її й повертає потрібний код. Скрипт варто тримати <b>поза</b> робочою папкою репозиторію (або в ігнорованому місці), бо Git змінює файли при перемиканні комітів, і скрипт може зникнути.",
      "Запуск виглядає так: <code>git bisect start ПОГАНИЙ ХОРОШИЙ</code> і <code>git bisect run sh перевірка.sh</code>. Далі нічого робити не треба: Git сам проходить історію й у кінці друкує коміт, що вніс помилку. Для тисяч комітів це секунди. По завершенню виконайте <code>git bisect reset</code>. Корисний допис: у <code>run</code> можна передати будь-яку команду, наприклад <code>npm test</code> чи <code>make check</code>.",
      "Команда <code>git rebase --exec КОМАНДА</code> (<code>-x</code>) вставляє перевірку після <b>кожного</b> коміту, який переноситься. Наприклад, <code>git rebase -x \"make test\" main</code> після застосування кожного коміту запустить тести. Якщо тест падає, rebase зупиняється саме на цьому коміті, і ви можете його виправити (<code>--edit</code>), а потім продовжити. Так гарантують, що <i>кожен</i> коміт серії працює, а не лише останній.",
      "Це дуже корисно перед відправленням гілки, яку ви склеювали чи переставляли: після інтерактивного rebase деякі проміжні коміти могли перестати збиратись. Цикл «-x тест» виявляє такі місця одразу. Команди можна комбінувати: <code>git rebase -i -x \"cargo check\" main</code> відкриє список і додасть після кожного коміту перевірку. Також вона допомагає при bisect: охайні, збірні коміти роблять пошук надійним.",
      "Обидва інструменти спираються на однакову ідею: передати рутину скрипту. Спільний нюанс — код повернення: 0 для успіху, ненульовий для невдачі. Поганий скрипт, що завжди повертає 0 (наприклад, забули прапорець -e або pipefail), створить помилкове враження, що все добре. Тому перевіряйте самі перевірки: запустіть їх на заздалегідь поганому й хорошому комітах.",
      "Підсумуємо главу: stash ховає незавершене, теги позначають релізи, cherry-pick переносить окремі коміти, bisect знаходить причину помилки, а rebase охайно переписує власну історію. Разом із reflog та revert ці інструменти дають повний контроль над історією проєкту, і ви використовуєте їх свідомо, а не навмання.",
    ],
    code: [
      sh`#!/usr/bin/env bash
# bisect run: Git сам знаходить перший поганий коміт
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
for i in 1 2 3 4 5 6 7 8; do
  echo "$i" > f.txt
  [ "$i" -ge 5 ] && echo bug > bug.txt
  git add -A
  git commit -q -m "Коміт $i"
done
git bisect start HEAD HEAD~7 > /dev/null
git bisect run test ! -f bug.txt > /dev/null
git log -1 --format=%s refs/bisect/bad
git bisect reset > /dev/null 2>&1`,
      sh`#!/usr/bin/env bash
# Скрипт-перевірка поза репозиторієм; код 125 пропускає коміт
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
chk=$(mktemp)
cat > "$chk" <<'SCRIPT'
[ -f f.txt ] || exit 125
! grep -q BUG f.txt
SCRIPT
for i in 1 2 3 4 5 6; do
  if [ "$i" -ge 4 ]; then echo BUG > f.txt; else echo "$i" > f.txt; fi
  git add -A
  git commit -q -m "Коміт $i"
done
git bisect start HEAD HEAD~5 > /dev/null
git bisect run sh "$chk" > /dev/null
git log -1 --format=%s refs/bisect/bad
git bisect reset > /dev/null 2>&1`,
      sh`#!/usr/bin/env bash
# rebase --exec: перевірка після кожного коміту серії
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 0 > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature
echo 1 > a.txt && git add a.txt && git commit -q -m "Крок 1"
echo 2 > b.txt && git add b.txt && git commit -q -m "Крок 2"
git rebase -q -x 'test -f f.txt' main > /dev/null
echo "rebase пройшов, код $?"
git log --format=%s`,
      sh`#!/usr/bin/env bash
# аварія: перевірка падає на другому коміті, rebase зупиняється (код 1)
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 0 > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature
echo 1 > a.txt && git add a.txt && git commit -q -m "Крок 1"
echo "TODO" > b.txt && git add b.txt && git commit -q -m "Крок 2"
git rebase -x '! git grep -q TODO' main`,
    ],
    note: "git bisect run КОМАНДА сам шукає поганий коміт за кодом завершення (0 добре, 1–124 погано, 125 пропустити). git rebase --exec запускає перевірку після кожного перенесеного коміту й зупиняється на першому невдалому.",
    work: "Для відтворюваної помилки bisect run знаходить винний коміт без участі людини, а rebase -x \"make test\" після squash і перестановок гарантує, що кожен коміт гілки збирається й проходить тести.",
    tasks: [
      "Які коди завершення сприймає git bisect run і що означає код 125?",
      "Що робить git rebase --exec і чому це корисно після перестановки комітів?",
    ],
  },
];
