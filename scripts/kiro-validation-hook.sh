#!/usr/bin/env bash
set -uo pipefail
cd "$(dirname "$0")/.."
mkdir -p .data
bash scripts/validate-project.sh > .data/kiro-validation.log 2>&1
result=$?
node -e 'const fs=require("node:fs");fs.writeFileSync("docs/build-evidence/kiro-hook-last-run.json",JSON.stringify({hook:"Stop",at:new Date().toISOString(),exitCode:Number(process.argv[1])},null,2)+"\n")' "$result"
tail -n 7 .data/kiro-validation.log
exit "$result"
