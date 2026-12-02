#!/usr/bin/env bash
# ⭐ (2026-12-02) Scene_2's walks (s2_walks.mjs) on their own dev server (127.0.0.1:5191), stopped at the end.
#   bash scripts/probes/s2_walks.sh            REC=<recording.json> SEED=<boot seed, 1> EXTRA="&<tunable>=<value>"
#   The runbook: scripts/probes/ORBIT_GATES.md §8 (one headless run at a time; no profile left in %TEMP%).
set -u
source "$(dirname "${BASH_SOURCE[0]}")/orbit_gates_lib.sh"
server_start "s2walks"
URL="http://127.0.0.1:$PORT/?sceneIndex=3&bootAnimOn=0&idleOrbitOn=0&bootSeed=${SEED:-1}${EXTRA:-}" node "$PROBES/s2_walks.mjs"
RC=$?
server_stop
exit $RC
