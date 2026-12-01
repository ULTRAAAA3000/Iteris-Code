// Еталонні рішення завдань Bash, глава 11 (id завдання -> повний скрипт). У сайт не потрапляють
const sh = (s) => s.raw.join("").replace(/\\\$\{/g, "${").replace(/\\`/g, "`");

export const SOLUTIONS_11 = {
  "bash-args-basic": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"

cat > args.sh <<'EOF'
#!/usr/bin/env bash
echo "$#"
for a in "$@"; do
  echo "[$a]"
done
EOF
bash args.sh one "two words" three
`,
  "bash-at-vs-star": sh`#!/usr/bin/env bash
count() { echo "$#"; }
set -- "a b" c

count "$@"
count "$*"
count $@
( IFS=,; echo "$*" )
`,
  "bash-usage": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"

cat > check.sh <<'EOF'
#!/usr/bin/env bash
usage() { echo "Використання: \${0##*/} <число>" >&2; }
(( $# == 1 )) || { usage; exit 2; }
[[ $1 =~ ^[0-9]+$ ]] || { usage; exit 2; }
echo "OK: $1"
EOF
bash check.sh 2>&1; echo "код: $?"
bash check.sh abc 2>&1; echo "код: $?"
bash check.sh 42 2>&1; echo "код: $?"
`,
  "bash-getopts": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"

cat > opts.sh <<'EOF'
#!/usr/bin/env bash
verbose=0; name=""; count=1
while getopts "vn:c:" opt; do
  case "$opt" in
    v) verbose=1 ;;
    n) name=$OPTARG ;;
    c) count=$OPTARG ;;
  esac
done
shift $((OPTIND - 1))
echo "verbose=$verbose name=$name count=$count"
echo "files: $*"
EOF
bash opts.sh -v -n Olena -c 3 a b
`,
  "bash-long-options": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"

cat > long.sh <<'EOF'
#!/usr/bin/env bash
verbose=0; name=""; count=1; args=()
while (( $# )); do
  case "$1" in
    --verbose) verbose=1 ;;
    --name=*)  name=\${1#*=} ;;
    --count)   count=$2; shift ;;
    *)         args+=("$1") ;;
  esac
  shift
done
echo "verbose=$verbose name=$name count=$count args=\${args[*]}"
EOF
bash long.sh --verbose --name=Olena --count 3 file1 file2
`,
  "bash-exit-codes": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
printf 'a\nb\n' > data.txt

cat > tool.sh <<'EOF'
#!/usr/bin/env bash
die() { echo "\${0##*/}: $1" >&2; exit "\${2:-1}"; }
[ -f "$1" ] || die "немає файла $1" 3
echo "рядків: $(wc -l < "$1")"
EOF
bash tool.sh data.txt 2>/dev/null; echo "код: $?"
bash tool.sh missing.txt 2>&1; echo "код: $?"
`,
  "bash-main-template": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"

cat > lib.sh <<'EOF'
#!/usr/bin/env bash
add() { echo $(( $1 + $2 )); }
main() { echo "main виконано"; }
if [[ \${BASH_SOURCE[0]} == "$0" ]]; then
  main "$@"
fi
EOF
source ./lib.sh
add 2 3
bash lib.sh
`,
  "bash-dotenv": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
cat > .env <<'EOF'
# налаштування
HOST=localhost
PORT=8080

NAME="Iteris Code"
EOF
declare -A cfg

while IFS='=' read -r key value; do
  [[ -z $key || $key == \#* ]] && continue
  value=\${value#\"}
  value=\${value%\"}
  cfg[$key]=$value
done < .env
for k in $(printf '%s\n' "\${!cfg[@]}" | sort); do
  echo "$k=\${cfg[$k]}"
done
`,
  "bash-logging": sh`#!/usr/bin/env bash
declare -A LEVELS=([DEBUG]=0 [INFO]=1 [WARN]=2 [ERROR]=3)
LOG_LEVEL=WARN

log() {
  local level=$1; shift
  if (( LEVELS[$level] >= LEVELS[$LOG_LEVEL] )); then
    echo "[$level] $*"
  fi
}

log DEBUG "деталі"
log INFO "початок"
log WARN "диск майже повний"
log ERROR "збій запису"
`,
  "bash-self-test": sh`#!/usr/bin/env bash
passed=0; total=0
assert_eq() {
  total=$((total + 1))
  if [[ "$1" == "$2" ]]; then passed=$((passed + 1)); echo "ok: $3"
  else echo "FAIL: $3 (очікували '$1', отримали '$2')"; fi
}
add() { echo $(( $1 + $2 )); }
is_even() { (( $1 % 2 == 0 )); }

test_add() { assert_eq 5 "$(add 2 3)" test_add; }
test_even() { is_even 4 && r=0 || r=1; assert_eq 0 "$r" test_even; }

for t in $(compgen -A function test_); do "$t"; done
echo "підсумок: $passed/$total"
`,
};
