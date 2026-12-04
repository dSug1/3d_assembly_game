# RND11 — The tilt's blends at a part's sides close in: the view's step and roll where the close-in gizmo leaves the top

> **STATUS** · ⏳ **QUEUED 2026-12-04** — his word: *"still open: capture in the md files for future improvement"*. Nothing built.
> **NEXT** · on his word: the study (his four-part method: the rules → the obstacles and fallbacks → a systematic design from prior art → an
> audit), then the build behind a switch.
> **LAST VERIFIED** · measured 2026-12-04 on `baaca9b6` (branch `1.0.163a-Close_in_restudy`, merged into `1.0.163-` at `d9ec1be0`),
> `scripts/probes/s2_walks.mjs`, seed 1 — [`SCENE_2_REWORK.md`](../../30_OBJECTS_3D/spec/SCENE_2_REWORK.md) §4.12.

## The finding

Since the close-in gizmo crosses the plinth's rounded corners (`SCENE_2_REWORK.md` §4.12, `landingNoSink` 1) it leaves the plinth's TOP for its
SIDES, and `s2_walks` reads **18 anomalies against the inward baseline's 12** — the count §4.12 set as its gate, NOT met. The 6 over it are no
stall but VIEWS, **each the same with P2 off** (`landingScene2` 0) — so not the no-sink fix's, the tilt's as built:

* **a 12° view step** at the tilt's exit and entry (`close.to.side`, `seat.to.top`): the square camera's 6° a frame after the switch's hold
  frame — the tilted pole as built ([`TILTED_POLE_CLOSE_IN.md`](../../40_RENDER_SCENE/spec/TILTED_POLE_CLOSE_IN.md)), its geometry new here: a
  side next to a tilted top, the rounded corners two 27 mm facets at 30° and 60°;
* **the picture rolled off the vertical** by the blend between a side's square pose and the tilted top's: **25°** at a corner
  (`close.side.up`, yaw 45.9°) and **71°** (`seat.to.top`, read looking 72° down, where the roll off the vertical is nearly undefined), coming
  back at 2 – 5° a frame;
* the view's roll stays ≤ 5° a frame in every close-in and seat leg (no jump: a slow lean, then its return).

**Not part of it**: `far.top.dx2` — the far leg ending on the plinth's BOTTOM (F-N2: a face lying on the floor kept a place, his word D-N4, C13).

**Why it was not seen before**: with the inward normal (§4.9) the close-in orbit stayed on the plinth's top (§4.7's travel corrected in §4.9) —
`Scene_2`'s sides were never reached close in. `Scene_1`'s cube has no narrow facets between its sides.

## What a fix must respect

* ⛔ The orbit is CLOSED (`RND5`; the reference [`CAMERA_FOLLOWS_GIZMO.md`](../../40_RENDER_SCENE/spec/CAMERA_FOLLOWS_GIZMO.md) §20): behind a
  switch, 0 = LIVE, `Scene_1` / `Scene_0` / `Scene_0bis` bit for bit at 0 (the replays); his look on the device at 1.
* **No scene roll on screen** (his rule 2026-11-18, [`UPRIGHT_PICTURE.md`](../../40_RENDER_SCENE/spec/UPRIGHT_PICTURE.md)): gravity along the
  screen's vertical — the 25° and 71° leans are against it. The study first defines the roll's measure near looking straight down (the 71° was
  read at 72° down).
* One owner a pose ([`SCENE_WORKFLOW.md`](../../20_GAME_RULES/spec/SCENE_WORKFLOW.md) §10.3 C14): the tilt's blend and the square camera — no later
  stage undoing the tilt.
* Before proposing a design, what was already tried: [`TILTED_ORBIT_REBUILD_SCOPE.md`](../../40_RENDER_SCENE/spec/TILTED_ORBIT_REBUILD_SCOPE.md)
  §21 – §32, [`POLAR_ORBIT_CLEANUP.md`](../../40_RENDER_SCENE/spec/POLAR_ORBIT_CLEANUP.md) §8.5, [`UPRIGHT_LESSONS.md`](../../40_RENDER_SCENE/spec/UPRIGHT_LESSONS.md).
  ⛔ Never a 3D orientation widget.

## The gates (when built)

* `s2_walks.sh` on `Scene_2`: the 6 view anomalies gone, the count ≤ 12; no stall back at the corners (`close.side.dx` ≤ 7 / 60, `.dx.back`
  ≤ 11 / 90, `.dy.down` ≤ 4 / 30 — as on `baaca9b6`);
* the view's step a frame and its roll off the vertical at the tilt's exit and entry bounded (the numbers set by the study);
* the replays bit for bit at 0; `zone_batch.sh`; `npm run verify`; his look on the device (rule 5).

## Where to start reading

`SCENE_2_REWORK.md` §4.12 (the measure, the walks' table); `TILTED_POLE_CLOSE_IN.md` (T1 – T12);
[`LEVEL_FACE_ENTRY.md`](../../40_RENDER_SCENE/spec/LEVEL_FACE_ENTRY.md) §3 (the square camera's share — `src/render/assembly_wiring.ts`, the
level reading ≈ line 716 – 731, the blend ≈ 1463 – 1473); `UPRIGHT_LESSONS.md`.
