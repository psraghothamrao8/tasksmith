#!/bin/bash
# One-command audit: build the runner image, replay the whole pipeline without a key, re-run the
# Harbor matrix, the cheating agents and the spec-alignment gate on the replayed tasks, and print
# one receipt. Needs only Docker. Takes about 30-45 minutes (Harbor runs every check in Docker).
#   bash scripts/judge_audit.sh
set -u
cd "$(dirname "$0")/.."
OUT="$PWD/audit-out"; rm -rf "$OUT"; mkdir -p "$OUT"
run() { docker run --rm --privileged -v "$OUT:/out" tasksmith "$@"; }
docker build -q -t tasksmith . >/dev/null || { echo "docker build failed"; exit 1; }
run replay                                   > "$OUT/replay.log" 2>&1; r1=$?
run adversarial /out/replay                  > "$OUT/adversarial.log" 2>&1; r2=$?
run spec /out/replay --backend replay --workdir /tmp/w > "$OUT/spec.log" 2>&1; r3=$?
run scorecard /out/replay                    > "$OUT/scorecard.log" 2>&1
ok() { [ "$1" -eq 0 ] && echo PASS || echo FAIL; }
echo "Tasksmith audit receipt"
echo "  replay (scan, build, validate, package, Harbor nop/oracle): $(ok $r1)  $(grep -o 'harbor matrix pass [0-9]*/[0-9]*' "$OUT/replay.log" | tail -1)"
echo "  adversarial (3 cheats per task must score 0.0):            $(ok $r2)"
echo "  spec-alignment gate (no open gaps, matrix after OK):         $(ok $r3)  $(grep -o 'spec: .*' "$OUT/spec.log" | tail -1)"
echo; tail -n 12 "$OUT/scorecard.log"
echo; echo "logs and outputs: $OUT"
