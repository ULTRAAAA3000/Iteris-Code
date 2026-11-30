// Еталонні рішення завдань Git, глава 08 (id завдання -> повний скрипт). У сайт не потрапляють
const sh = (s) => s.raw.join("").replace(/\\\$\{/g, "${").replace(/\\`/g, "`");

export const SOLUTIONS_08 = {
  "git-pr-flow": sh`#!/usr/bin/env bash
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

git switch -q -c fix-login
echo 2 > login.txt && git add login.txt && git commit -q -m "Виправ вхід"
git push -q -u origin fix-login
git switch -q main
git merge -q --no-ff -m "Злий запит: виправ вхід" fix-login
git push -q origin main
git push -q origin --delete fix-login
git branch -d fix-login > /dev/null
git --git-dir="$srv/origin.git" branch --format='%(refname:short)'
git log --format=%s --first-parent
`,
  "git-gitflow-release": sh`#!/usr/bin/env bash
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
git switch -q main

git switch -q -c release/1.1 develop
echo "1.1" > VERSION && git add VERSION && git commit -q -m "Підготуй реліз 1.1"
git switch -q main
git merge -q --no-ff -m "Реліз 1.1" release/1.1
git tag -a v1.1 -m "Версія 1.1"
git log --first-parent --format=%s
git describe --tags
`,
  "git-conventional-log": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
for m in "feat: додай вхід" "fix: виправ округлення" "docs: опиши запуск" "feat(search): додай фільтри" "chore: онови залежності"; do
  echo "$m" >> log.txt; git add log.txt; git commit -q -m "$m"
done

echo "Нові можливості:"
git log --reverse --grep='^feat' --format='- %s'
echo "Виправлення:"
git log --reverse --grep='^fix' --format='- %s'
`,
  "git-hook-precommit": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
# (репозиторій порожній, хук ще не встановлено)

cat > .git/hooks/pre-commit <<'HOOK'
#!/bin/sh
if git diff --cached | grep -q '^+.*TODO'; then
  echo "pre-commit: знайдено TODO"
  exit 1
fi
HOOK
chmod +x .git/hooks/pre-commit
echo "готовий код" > a.txt && git add a.txt
git commit -q -m "Чистий коміт"
echo "TODO: дописати" > b.txt && git add b.txt
git commit -q -m "З TODO" > /dev/null 2>&1 || echo "коміт відхилено"
git log --format=%s | wc -l
`,
  "git-protected-main": sh`#!/usr/bin/env bash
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
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main

echo "прямо" >> f.txt && git commit -q -am "Прямо в main"
git push -q origin main 2> /dev/null || echo "прямий push відхилено"
git reset -q --hard HEAD~1
git switch -q -c feature/search
echo "пошук" > search.txt && git add search.txt && git commit -q -m "Додай пошук"
git push -q -u origin feature/search && echo "гілку прийнято"
git switch -q main
git merge -q --ff-only feature/search
PLATFORM=1 git push -q origin main
git --git-dir="$srv/origin.git" log -1 --format=%s main
`,
  "git-rescue-main": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo "робочий" > app.txt && git add app.txt && git commit -q -m "Реліз 1.0"
git tag v1.0.0
for i in 1 2 3; do echo "$i" > "f$i.txt"; git add -A; git commit -q -m "feat: функція $i"; done
echo "BROKEN" > broken.txt && git add -A && git commit -q -m "feat: зламана функція"
echo 5 > f5.txt && git add -A && git commit -q -m "feat: функція 5"

git bisect start HEAD v1.0.0 > /dev/null
git bisect run test ! -f broken.txt > /dev/null
git log -1 --format=%s refs/bisect/bad
bad=$(git rev-parse refs/bisect/bad)
git bisect reset > /dev/null 2>&1
git revert --no-edit "$bad" > /dev/null
ls
git log -1 --format=%s | cut -c1-6
`,
  "git-submodule-add": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
base=$(mktemp -d)
git init -q --bare -b main "$base/lib.git"
seed=$(mktemp -d)
git clone -q "$base/lib.git" "$seed/s" 2> /dev/null
git -C "$seed/s" config user.name "Автор"
git -C "$seed/s" config user.email "author@example.com"
echo "бібліотека" > "$seed/s/lib.txt"
git -C "$seed/s" add lib.txt && git -C "$seed/s" commit -q -m "Версія 1 бібліотеки"
git -C "$seed/s" push -q origin main

git -c protocol.file.allow=always submodule add -q "$base/lib.git" libs/tool
git status --short
grep -c 'path = libs/tool' .gitmodules
git commit -q -m "Додай підмодуль"
ls libs/tool
`,
  "git-release-changelog": sh`#!/usr/bin/env bash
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
git describe --tags
`,
};
