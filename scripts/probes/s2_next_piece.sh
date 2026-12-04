#!/usr/bin/env bash
# ⭐ (2026-12-04) Scene_2's next piece after the seat (s2_next_piece.mjs) on its own dev server (127.0.0.1:$PORT, 5191 by default), stopped at the end.
#   bash scripts/probes/s2_next_piece.sh            SHOTS=<dir> SEED=<boot seed, 1> NOSEAT=1 (no E03 seat tried) EXTRA="&<tunable>=<value>"
#   The runbook: scripts/probes/ORBIT_GATES.md §8 (one headless run at a time; no profile left in %TEMP%).
set -u
source "$(dirname "${BASH_SOURCE[0]}")/orbit_gates_lib.sh"
server_start "s2next"
URL="http://127.0.0.1:$PORT/?sceneIndex=3&bootAnimOn=0&idleOrbitOn=0&bootSeed=${SEED:-1}${EXTRA:-}" node "$PROBES/s2_next_piece.mjs"
RC=$?
server_stop
exit $RC
