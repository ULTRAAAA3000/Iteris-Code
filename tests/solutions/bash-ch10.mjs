// Еталонні рішення завдань Bash, глава 10 (id завдання -> повний скрипт). У сайт не потрапляють
const sh = (s) => s.raw.join("").replace(/\\\$\{/g, "${").replace(/\\`/g, "`");

export const SOLUTIONS_10 = {
  "bash-set-e": sh`#!/usr/bin/env bash
( set -e; false; echo "не дійде" )
echo "код: $?"
( set -e; if false; then :; fi; echo "дійшли" )
( set -e; false || true; echo "захищено" )
`,
  "bash-set-u": sh`#!/usr/bin/env bash
defined=1

echo "[\${undefined-}]"
[[ -v defined ]] && echo "є"
( set -u; echo "$nope" ) 2>/dev/null || echo "помилка зловлена"
`,
  "bash-pipefail": sh`#!/usr/bin/env bash
false | true
echo "без: $?"
set -o pipefail
false | true
echo "з pipefail: $?"
true | false | true
echo "\${PIPESTATUS[*]}"
`,
  "bash-trap-err": sh`#!/usr/bin/env bash
( set -eE; trap 'echo "ERR: $BASH_COMMAND"' ERR; trap 'echo прибрано' EXIT; false )
echo "код: $?"
`,
  "bash-debug": sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"

( PS4='+ '; set -x; a=1; b=2 ) 2>trace.txt
cat trace.txt
echo 'echo ok' > good.sh
bash -n good.sh && echo "синтаксис OK"
`,
  "bash-defensive-header": sh`#!/usr/bin/env bash
die() {
  echo "помилка: $1" >&2
  exit "\${2:-1}"
}
require_cmd() {
  command -v "$1" >/dev/null || die "потрібна програма $1" 3
}

require_cmd bash && echo "bash знайдено"
( require_cmd no_such_tool_xyz ) 2>&1
echo "код: $?"
`,
};
