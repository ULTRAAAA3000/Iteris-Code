// Еталонні рішення завдань Bash, глава 12 (id завдання -> повний скрипт). У сайт не потрапляють
const sh = (s) => s.raw.join("").replace(/\\\$\{/g, "${").replace(/\\`/g, "`");

export const SOLUTIONS_12 = {
  "bash-word-count": sh`#!/usr/bin/env bash
top_words() {
  tr -cs 'A-Za-z' '\n' | tr 'A-Z' 'a-z' | sed '/^$/d' | sort | uniq -c | sort -k1,1nr -k2,2 | head -n "\${1:-10}" | awk '{print $2, $1}'
}

text="The cat and the dog. The bird and THE cat!"
top_words 3 <<< "$text"
`,
  "bash-access-log": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
cat > access.log <<'EOF'
10.0.0.1 - - [01/Dec/2026:10:00:01 +0000] "GET /index.html HTTP/1.1" 200 512
10.0.0.2 - - [01/Dec/2026:10:00:02 +0000] "GET /missing HTTP/1.1" 404 128
10.0.0.1 - - [01/Dec/2026:10:00:03 +0000] "POST /login HTTP/1.1" 302 0
10.0.0.3 - - [01/Dec/2026:10:00:04 +0000] "GET /index.html HTTP/1.1" 200 512
10.0.0.2 - - [01/Dec/2026:10:00:05 +0000] "GET /old HTTP/1.1" 404 128
10.0.0.1 - - [01/Dec/2026:10:00:06 +0000] "GET /api HTTP/1.1" 500 64
EOF

awk '{c[$9]++} END {for (s in c) print s, c[s]}' access.log | sort
awk '{print $1}' access.log | sort | uniq -c | sort -k1,1nr -k2,2 | head -n 1 | awk '{print "top: " $2, $1}'

cd /
rm -rf "$work"
`,
  "bash-backup-rotation": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
mkdir src
echo one > src/a.txt
keep=2

backup() {
  tar -czf "backup-$1.tar.gz" -C src a.txt && ls -1 backup-*.tar.gz | sort | head -n -"$keep" | xargs -r rm --
}

for d in 01 02 03 04; do backup "2026-12-$d"; done
ls -1 backup-*.tar.gz 2>/dev/null
tar -tzf backup-2026-12-04.tar.gz 2>/dev/null | sort
cd /
rm -rf "$work"
`,
  "bash-ini-config": sh`#!/usr/bin/env bash
conf='[server]
host=localhost
port=8080
; коментар
[db]
name=app
user=admin'
declare -A cfg
section=""

while IFS= read -r line; do
  [[ -z $line || $line == \;* ]] && continue
  if [[ $line =~ ^\[(.+)\]$ ]]; then
    section=\${BASH_REMATCH[1]}
  else
    cfg["$section.\${line%%=*}"]=\${line#*=}
  fi
done <<< "$conf"

echo "host: \${cfg[server.host]:-}"
echo "port: \${cfg[server.port]:-}"
echo "db: \${cfg[db.name]:-}/\${cfg[db.user]:-}"
echo "timeout: \${cfg[server.timeout]:-30}"
`,
  "bash-csv-report": sh`#!/usr/bin/env bash
report() {
  cat <<'EOF'
category,item,amount
food,bread,2.50
food,milk,1.20
tech,cable,7.00
tech,mouse,15.25
home,lamp,12.00
EOF
}

report | awk -F, 'NR > 1 {t[$1] += $3} END {for (c in t) printf "%s %.2f\n", c, t[c]}' | sort
report | awk -F, 'NR > 1 {s += $3} END {printf "разом %.2f\n", s}'
`,
  "bash-todo-manager": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
file=tasks.txt
touch "$file"

task_add() { echo "$(( $(wc -l < "$file") + 1 ))|-|$*" >> "$file"; }
task_list() {
  awk -F'|' '{printf "%s [%s] %s\n", $1, ($2 == "x" ? "x" : " "), $3}' "$file"
}
task_finish() {
  awk -F'|' -v OFS='|' -v id="$1" '$1 == id {$2 = "x"} {print}' "$file" > tasks.tmp && mv tasks.tmp "$file"
}

task_add купити молоко
task_add написати код
task_finish 1
task_list
cd /
rm -rf "$work"
`,
  "bash-mini-framework": sh`#!/usr/bin/env bash
assert_eq() { [[ "$1" == "$2" ]] || { echo "  очікували '$1', отримали '$2'"; return 1; }; }

run_tests() {
  local t rc passed=0 total=0
  for t in $(compgen -A function test_); do
    total=$((total + 1))
    ( set -e; "$t" ) >/dev/null 2>&1; rc=$?
    if (( rc == 0 )); then passed=$((passed + 1)); echo "ok: $t"; else echo "FAIL: $t"; fi
  done
  echo "підсумок: $passed/$total"
  (( passed == total ))
}

test_add() { assert_eq 5 $((2 + 3)); }
test_broken() { assert_eq 4 $((2 + 3)); }
test_upper() { local s=abc; assert_eq ABC "\${s^^}"; }

run_tests
echo "код: $?"
`,
  "bash-course-summary": sh`#!/usr/bin/env bash
set -euo pipefail
work=$(mktemp -d)
trap 'echo прибирання; rm -rf "$work"' EXIT

need() { command -v "$1" >/dev/null 2>&1 || { echo "потрібна програма $1" >&2; return 1; }; }

main() {
  echo "старт"
  need bash && echo "залежність: bash"
  echo "робота в тимчасовій папці"
}

main "$@"
`,
};
