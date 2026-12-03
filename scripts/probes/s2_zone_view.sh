#!/usr/bin/env bash
# ⭐ (2026-12-03) Scene_2's view through the piece zone's roll and turn (s2_zone_view.mjs — C16) on its own dev server (127.0.0.1:5191), stopped at the end.
#   bash scripts/probes/s2_zone_view.sh            SHOTS=<dir> SEED=<boot seed, 1> PRE=<px, -40> DXPX=<px, 480> EXTRA="&<tunable>=<value>"
#   The runbook: scripts/probes/ORBIT_GATES.md §8 (one headless run at a time; no profile left in %TEMP%).
set -u
source "$(dirname "${BASH_SOURCE[0]}")/orbit_gates_lib.sh"
server_start "s2zone"
URL="http://127.0.0.1:$PORT/?sceneIndex=3&bootAnimOn=0&idleOrbitOn=0&bootSeed=${SEED:-1}${EXTRA:-}" node "$PROBES/s2_zone_view.mjs"
RC=$?
server_stop
exit $RC
