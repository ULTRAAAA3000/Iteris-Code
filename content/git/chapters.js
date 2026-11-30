/* Курс Git: глави й уроки в порядку проходження. adv: true — урок лише для просунутого рівня, без нього базовий рівень лишається цілісним.
   Курс скорочено до 8 глав і 67 уроків (50 базових + 17 просунутих): Git — інструмент, а не мова, тому глибина важливіша за кількість.
   Шаблон і слоти: Documentation/course-template.md (лист Git), інструкція авторам: Documentation/git-course-authoring.md.
   Завдання запускаються як скрипти Bash (lang: "bash", файл main.sh): репозиторій створюється в тимчасовій папці.
   Старих уроків із завданнями немає (у content/lessons.js є 10 оглядових уроків без завдань), тому keep не використовується. */
const ch = (id, name, lessons) => ({ id, name, lessons });
const L = (t, adv = false, keep) => ({ t, adv, ...(keep ? { keep } : {}) });

const CHAPTERS = [
  ch("01", "Старт: репозиторій і коміт", [
    L("Що таке Git і навіщо контроль версій"),
    L("Налаштування: git config і автор комітів"),
    L("Перший репозиторій: git init і git status"),
    L("Перший коміт: git add і git commit"),
    L("Повідомлення комітів, що пояснюють зміни"),
    L("Що лежить усередині: папка .git"),
  ]),
  ch("02", "Історія й перегляд змін", [
    L("git log: читання історії"),
    L("Компактна історія: --oneline, --graph і --stat"),
    L("git show: один коміт"),
    L("git diff: робоча папка, індекс і коміти"),
    L("Посилання на коміти: HEAD, ~ і ^"),
    L("Пошук в історії: --grep, --author і -S"),
    L("git blame: хто змінив рядок", true),
    L("Об'єкти Git: blob, tree і commit", true),
  ]),
  ch("03", "Індекс, staging і .gitignore", [
    L("Три області: робоча папка, індекс і репозиторій"),
    L("git add: вибіркове індексування"),
    L("Скасування індексування: git restore --staged"),
    L(".gitignore: шаблони й правила"),
    L("Видалення й перейменування: git rm і git mv"),
    L("Часткові коміти: git add -p", true),
    L("Індекс зсередини: ls-files, exclude і intent-to-add", true),
  ]),
  ch("04", "Гілки й злиття", [
    L("Що таке гілка"),
    L("Створення й перемикання: git switch"),
    L("Перегляд, перейменування й видалення гілок"),
    L("Detached HEAD"),
    L("git merge: перемотування (fast-forward)"),
    L("Злиття з merge-комітом і --no-ff"),
    L("Конфлікти: як Git їх показує"),
    L("Розв'язання конфліктів і merge --abort"),
    L("Порівняння гілок: A..B і A...B", true),
    L("git worktree: кілька папок з одного репозиторію", true),
    L("rerere: пам'ять про розв'язання конфліктів", true),
  ]),
  ch("05", "Віддалені репозиторії", [
    L("Що таке remote і origin"),
    L("git clone і git remote"),
    L("git fetch: отримати без змін"),
    L("git pull: fetch і merge"),
    L("git push і відстежувані гілки"),
    L("Відхилений push: що робити"),
    L("push --force-with-lease", true),
    L("Кілька remote: origin і upstream", true),
  ]),
  ch("06", "Скасування й відновлення", [
    L("git restore: відкат файлів"),
    L("git reset: --soft, --mixed і --hard"),
    L("git revert: безпечне скасування"),
    L("git commit --amend"),
    L("git clean: прибирання неслідкованих файлів"),
    L("reflog: захисна сітка"),
    L("Видалення секретів з історії", true),
    L("fsck і збирання сміття: git gc", true),
    L("Практикум: п'ять аварій і їх виправлення", true),
  ]),
  ch("07", "Stash, теги, rebase і пошук помилок", [
    L("git stash: відкласти роботу"),
    L("Теги: легкі й анотовані"),
    L("git cherry-pick"),
    L("git bisect: пошук коміту з помилкою"),
    L("rebase: переносимо гілку на main"),
    L("Конфлікти під час rebase і золоте правило"),
    L("rebase -i: reword, squash і порядок комітів"),
    L("fixup і autosquash", true),
    L("rebase --onto", true),
    L("Автоматизація: bisect run і rebase --exec", true),
  ]),
  ch("08", "Робочі процеси, хуки й проєкти", [
    L("Pull request і GitHub Flow"),
    L("Trunk-based development і GitFlow"),
    L("Conventional Commits і чисті коміти"),
    L("Хуки: pre-commit і commit-msg"),
    L("Проєкт: командна робота з гілками"),
    L("Сценарій: врятувати зламаний main"),
    L("Підмодулі: git submodule", true),
    L("Проєкт: випуск версії й підсумок курсу", true),
  ]),
];

let n = 0;
export const GIT_CHAPTERS = CHAPTERS.map((c) => {
  const from = n + 1;
  n += c.lessons.length;
  return { id: c.id, name: c.name, from, to: n, lessons: c.lessons.map((l, i) => ({ n: from + i, ...l })) };
});
export const GIT_OUTLINE = GIT_CHAPTERS.flatMap((c) => c.lessons.map((l) => ({ ...l, ch: c.name })));
