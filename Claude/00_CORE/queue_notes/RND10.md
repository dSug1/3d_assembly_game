# RND10 — The approach's gap queries outside the frame's ledger (`F5`)

> **STATUS** · ⏳ **QUEUED 2026-12-03** — his word: *"record the collision queries in the md file for future fix"*. Nothing built.
> **NEXT** · on his word: the measure (how far a frame goes past 24 during an approach, both scenes), then the fix behind a switch.
> **LAST VERIFIED** · found by a code read 2026-12-03 on `51d148e3` (branch `1.0.162-`) — ⛔ NOT measured.

## The finding

The owner's budget: **24 gap queries a frame**, every check included (*"i am testing on iphone"*). `F5` built ONE LEDGER A FRAME
([`ORBIT_ANY_SHAPE.md`](../../40_RENDER_SCENE/spec/ORBIT_ANY_SHAPE.md) §7, F5): `st.pieceQueries` reset before `assemblyFrame`, the solve given what
is left, every check charged to its frame (`queriesLeft`). The one exception on record: a tap's turn check (`pieceTurnBlocker`), an event.

⛔ **The approach is not in the ledger.** `approachMove` (`src/render/assembly_wiring.ts:1773`) asks the solver's gap at each candidate
(`envAt(cand).gap(q)`) and never adds to `st.pieceQueries`:

| the approach's step | queries |
|---|---|
| in, free | 1 |
| in, blocked (6 halvings) | 7 |
| out, free (the gap where it is, then the step) | 2 |
| out, blocked (+ the blocker's name for the HUD, a fresh env) | 9 |

It is called from two places, both uncharged:

* **the coast, IN the frame**: `assemblyFrame` (`assembly_wiring.ts:1431`) runs after the reset (`green_box_wiring.ts:852`) and before the solve
  (`:881`, `maxQueries` = 24 − what is charged) — the solve still gets its whole 24: the frame can reach **24 + 9**;
* **the finger, per pointer event**: `approachInput` (`assembly_wiring.ts:1834`), from the pinch (`hold_wiring.ts:64`) and A + left drag
  (`pointer_wiring.ts:334`) — up to 9 each move, between frames, never in any ledger.

The HUD's `q` (`hud_paint.ts:98`) shows the ledger, so it under-reports during an approach. Checked uncharged: nothing else found by a read of
the `.gap(` calls — the step back (`piece_turn_wiring.ts:216 – 234`), the ring's hold (`green_box_wiring.ts:905`), the stuck check (`:1287`) and the
support (`assembly_wiring.ts:972`) are charged.

## The root cause, and the proposal (not built)

The approach moves the piece from the pointer handler — outside the frame where the ledger lives — and its coast, inside the frame, was never
charged. ⛔ Not a patch on the count: **one owner of the approach's move, inside the ledger.**

1. The finger's approach accumulated by the pointer handler (its `da`, recorded for the coast as today) and applied ONCE in the frame, by the
   same path as the coast — one move a frame, wherever it comes from.
2. That move charged to `st.pieceQueries` and bounded by `queriesLeft`: what does not fit is carried to the next frame (`F5`'s own rule — a check
   that does not fit is resumed next frame); the halvings cut short when the frame is short (the stop a little further out, never inside:
   `approachStepFree` keeps the gap).
3. ⛔ Rejected: declaring the approach an event like `pieceTurnBlocker` — a drag is a stream of events, every frame.

## The constraints

* ⛔ The orbit is CLOSED (`RND5`; the reference [`CAMERA_FOLLOWS_GIZMO.md`](../../40_RENDER_SCENE/spec/CAMERA_FOLLOWS_GIZMO.md) §20) and the approach
  is part of it: behind a switch, 0 = LIVE; at 1 the approach's places identical wherever the frame had room, changed only where it overran.
* One ledger, reset at one place (`green_box_wiring.ts:852`); no second counter.
* The coast records what the drag applies ([`SCENE_WORKFLOW.md`](../../20_GAME_RULES/spec/SCENE_WORKFLOW.md) §10.3 C11).
* ⚠ The two-hands options proposed 2026-12-03 (the push by a second finger) drive this path more: this row before them.

## The gates

* **The measure first** (no fix without it): the frames' queries during A + drag and pinch walks on `Scene_1` and `Scene_2`, the approach's
  counted beside the ledger (`walk_probe.mjs` records the frame's queries) — how often, and by how much, a frame passes 24.
* A vector RED first: an approach step blocked by a part, then the frame's solve — the frame's ledger ≤ 24, the approach's queries in it.
* The replays bit for bit at 0 (`replay_probe.mjs` drives A + drag); at 1, no frame past 24, before → after; the zone probes; `npm run verify`.
* His look on the device (the iPhone: his reason for 24).

## Dated entries

* **2026-12-03** — found by a code read during the two-hands study (an agent's report, checked in the code); his word: *"record the collision
  queries in the md file for future fix"* — the row written; a pointer beside `F5` (`ORBIT_ANY_SHAPE.md` §7).
