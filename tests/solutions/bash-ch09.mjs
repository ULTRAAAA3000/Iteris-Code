// Еталонні рішення завдань Bash, глава 09 (id завдання -> повний скрипт). У сайт не потрапляють
const sh = (s) => s.raw.join("").replace(/\\\$\{/g, "${").replace(/\\`/g, "`");

export const SOLUTIONS_09 = {
  "bash-substring": sh`#!/usr/bin/env bash
d=20261127

echo "\${d:0:4}-\${d:4:2}-\${d:6:2}"
echo "\${#d}"
echo "\${d: -2}"
`,
  "bash-defaults": sh`#!/usr/bin/env bash
unset PORT NAME
HOST=""
VERBOSE=1

echo "\${PORT:-8080}"
echo "\${HOST:-localhost}"
: "\${NAME:=guest}"
echo "$NAME"
echo "\${VERBOSE:+-v}"
`,
  "bash-trim-pattern": sh`#!/usr/bin/env bash
url=https://example.com/path/page.html

rest=\${url#https://}
host=\${rest%%/*}
path=/\${rest#*/}
file=\${url##*/}
ext=\${file##*.}
name=\${file%.*}
echo "$host"
echo "$path"
echo "$ext"
echo "$name"
`,
  "bash-replace": sh`#!/usr/bin/env bash
s=2026-11-27

echo "\${s//-/.}"
echo "\${s/-/.}"
echo "\${s//-/}"
echo "\${s/#2026/YEAR}"
`,
  "bash-case-expansion": sh`#!/usr/bin/env bash
s="Hello World"
t="iteris course"
a=YES
b=yes

echo "\${s^^}"
echo "\${s,,}"
echo "\${t^}"
[[ \${a,,} == \${b,,} ]] && echo "однакові"
`,
  "bash-printf-format": sh`#!/usr/bin/env bash
printf -v line '%05d-%s' 42 abc
echo "$line"
printf '%x\n' 255
printf '%q\n' "a b"
printf '%.2f\n' 3.14159
`,
  "bash-parse-string": sh`#!/usr/bin/env bash
line="host=localhost;port=8080;debug=true"
declare -A cfg

IFS=';' read -ra pairs <<< "$line"
for kv in "\${pairs[@]}"; do
  cfg[\${kv%%=*}]=\${kv#*=}
done
for k in $(printf '%s\n' "\${!cfg[@]}" | sort); do
  echo "$k -> \${cfg[$k]}"
done
`,
  "bash-indirect": sh`#!/usr/bin/env bash
db_dev=dev.local
db_prod=prod.local
env=prod

var="db_$env"
echo "\${!var}"
echo "\${!db_@}"
name=db_stage
printf -v "$name" '%s' stage.local
echo "\${!name}"
`,
};
