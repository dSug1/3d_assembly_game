# BIMANUAL INPUTS — roles by press order, the presses' memory, the conditions, the bench

> **STATUS** · ⏳ PROPOSED 2026-12-04 — nothing built · **OWNS** · the design of the two presses: which press drives the assembly,
> which the piece, and when the presses drive a RELATIVE move instead
> **READ IF** · you are about to build, judge or change the two-hands handling of the piece and the assembly
> **LAST VERIFIED** · 2026-12-04 (against [`INPUTS_TABLE.md`](INPUTS_TABLE.md) §0 – §1, `gestureConfig.ts`, branch `1.0.163-`)

## 0. Where it stands

* 2026-12-03 — the owner's goal: *"the feeling of two hands handling the piece and the assembly at the same time"* (he plays by
  mimicking a kid's hands). Two rounds of options were proposed (the conventional round rejected; the frontier round: the workbench,
  the gesture model — mock-ups of 2026-12-03 on real `Scene_2` frames, a private artifact page *Two-hands mockups*).
* 2026-12-03 — **his own option** (verbatim): *"first press drives the assembly, second press drives the piece, memory tracking of the
  presses, a list of conditions (for example press position on a band in the screen, aligned faces) where presses would drive relative
  movements (such as approach) and not individually assembly nor piece, possibly a workbench which defines what the presses drive
  (based on the conditions)"*.
* 2026-12-04 — his word: *"The core rule: roles by press order and Memory of the presses: OK"* (§1, §2 ACCEPTED); *"you need to detail the
  table with condition for each of the two presses"* (§3 – §4, PROPOSED); *"capture that design in a separate md file called bimanual
  inputs"* (this file); then *"I don't like the deadband: can it be something else: for example a UI on the screen (two arrows to show the
  approach with a zone to click)? check literature."* → §7 (open; the literature check under way).
* ⛔ Nothing built, nothing queued. Before any build: his decisions (§6), then the gates (§8).

## 1. ✅ The core rule — roles by press order (ACCEPTED 2026-12-04)

* **The first press drives the assembly**: its drag is today's orbit, wherever the finger lands.
* **The second press drives the piece**: its drag turns the piece under the finger, the release snaps onto the lit quad (as `IN14`).
* Both fingers may move at once — the two-hands feel.
* ⭐ **`D124` holds** (*a second press on another body steers the held one; one body moves at a time*): "driving the assembly" is the
  orbit — the camera and the piece travel round an assembly that stays still in the world. Both fingers moving, only the piece moves.

## 2. ✅ The presses' memory (ACCEPTED 2026-12-04)

A ledger keeps, for each press: its pointer, its role, where (mm on the glass) and when it landed, the conditions read at its landing,
and the drive it was given.

* **The drive is latched at the landing until the lift** — nothing switches under a moving finger.
* **The re-grip**: a finger lifts and a press lands within 15 mm and 500 ms of that lift → that role and its drive back, the conditions
  not read again. It holds with no finger left down, so one finger can carry on turning the piece.
* **The free role**: one role's finger lifted for longer → the next press takes the free role ("first" and "second" name the roles, not the
  order in time).
* **The end**: every finger up for 800 ms → the ledger cleared; the next press is a first press.
* 15 mm, 500 ms, 800 ms are proposed defaults, in mm and ms on the glass (rule 3: one constant in one place, `src/core/units.ts` /
  `gestureConfig.ts`).

## 3. What a press's conditions are made of (PROPOSED)

**Where it lands** (read at the landing):

* **The piece zone** — the piece on the glass + 5 mm, ≥ 9 mm, ≤ ⅓ of the short side (`IN14`, `pieceZone*`).
* **The band** — a strip 14 mm wide along one edge of the screen (which edge: D-B4).
* **A face of the piece** — counts for a tap only.
* **Elsewhere** — everything else, the parts included (a press on a part is empty space since 2026-11-02). The ⏸ button and the HUD are
  DOM: they never reach the bench.

**The scene's state** (read at the landing, latched with the drive):

* **Aligned faces** — the contact readout lit: the resting face looking at a placed part's face within `contactBandMm` (today a display
  only; it drives nothing).
* **Close in** — where the piece can collide: the turns step back, as today.
* **Far** — neither.

**Its motion**: a **drag** past the motion deadband (`motionDeadbandMm`, 3.5 mm — ⚠ the chat of 2026-12-03 said 2.3 mm: that is the
orbit's per-axis `orbitDeadbandMm`); a **tap**, released before; **held still** 200 ms (`IN14` §9.3); a **twist**, the angle between the
two fingers past its deadband (`IN14`). ⏳ The owner dislikes the deadbands → §7.

**Which condition wins at a landing**: the band → aligned faces (a landing in the zone) → the piece zone or a face of the piece →
elsewhere. In the goal's margins the capture acts by itself (`D183`, not an input).

## 4. The tables (PROPOSED 2026-12-03, detailed on his word 2026-12-04)

### 4.1 A — the first press (no other finger down, or the assembly's role free)

| # | it lands | state | its motion | it drives |
|---|---|---|---|---|
| A1 | elsewhere | far / close in | drag | **the assembly**: the orbit, as today bit for bit |
| A2 | elsewhere | any | tap / double tap | nothing / the undo (as today) |
| A3 | the piece zone | far / close in | drag | ⏳ D-B1: the piece turns (`IN14` as deployed — recommended), or the orbit if the order is strict |
| A4 | the piece zone | any | held still | the quads (as today) |
| A5 | a face of the piece | any | tap | its resting face (as today) |
| A6 | the band | any | drag along the band | **relative: the approach**, in / out; across the band nothing |
| A7 | the piece zone | aligned faces | drag | **relative: the slide** on that face, the alignment kept |
| A8 | elsewhere | aligned faces | drag | the orbit — the way to leave the face |

### 4.2 B — the second press (the first still down)

| # | the first drives | the second lands | state | its motion | the second drives | the pair |
|---|---|---|---|---|---|---|
| B1 | the orbit (A1, A8) | the piece zone | far / close in | drag | **the piece**: turns under the finger, the snap at its lift | orbit and turn at once (⏳ D-B3) |
| B2 | the orbit | elsewhere | far / close in | drag | **the piece**: the same turn, started away from it | — (the pinch's approach retired, ⏳ D-B2) |
| B3 | the orbit | a face of the piece | any | tap | its resting face | — |
| B4 | the orbit | the zone / elsewhere | any | tap | the roll, one stop clockwise (as `IN14`'s second-finger tap) — ⏳ D-B5 | — |
| B5 | the orbit | the piece zone | any | held still | the quads | the orbit goes on |
| B6 | the orbit, or the turn (A3) | the band | any | drag along the band | **relative: the approach** | composed with the first's drive, one solve |
| B7 | the approach (A6) | anywhere but the band | far / close in | drag | the piece turns | — |
| B8 | the turn (A3, if D-B1 keeps it) | anywhere | far / close in | twist / tap | the roll (`IN14`: × 8, its lift snaps) / one stop | the assembly's role stays free |
| B9 | the slide (A7) | anywhere but the band | aligned faces | any | — | **relative, read from both fingers** (⏳ D-B6): moving together = the slide; their gap = in / out along the face's normal, to contact; their twist = the roll about the normal |
| B10 | the slide (A7) | the band | aligned faces | drag along the band | the approach (the in / out of B9) | — |

### 4.3 M — the memory (§2)

| # | what happens | the next press | it gets |
|---|---|---|---|
| M1 | a finger lifts | lands within 15 mm and 500 ms of that lift | that role and its drive back, the conditions not read again (a re-grip) — even with no finger left down |
| M2 | the first lifts, the second still down | later or elsewhere | the free role, the assembly — through table A |
| M3 | the second lifts, the first still down | later or elsewhere | table B again |
| M4 | every finger up for 800 ms | any | the ledger cleared — a first press (table A) |

### 4.4 Desktop

The left button is the first press. ALT / CTRL held makes it the second, landing where the cursor is when the key goes down; the mouse
then drives it. A + drag is the band (the approach), as today.

## 5. The bench — the one arbiter (his "workbench which defines what the presses drive")

* **One pure function** in `src/input` (no engine — rule 1; golden vectors — rule 2): *(the conditions, the ledger, the press) → what
  the press drives*. Tables A, B, M are its specification, row for row.
* **One owner of the piece's pose**: every frame the drives are composed into one target pose and one solve, within the 24 queries a
  frame. ⚠ `RND10` (the approach's queries outside the frame's ledger) is fixed first — the approach becomes a condition's drive.
* **The child sees what the bench gave**: the band drawn faint, lit while it drives; the contact readout under aligned faces (today's).
* **A scene's plan may add conditions** (e.g. `Scene_2`'s entry axis gives B9's in / out its direction).
* Later, the gesture model (the frontier round's option 4) may read the same ledger to break a tie between conditions.

## 6. ⏳ The owner's decisions owed

| # | the question | where | proposed |
|---|---|---|---|
| D-B1 | A lone press on the piece: `IN14`'s one-finger turn kept, or the order applied strictly (one finger always the assembly)? | A3, B8 | kept (deployed; his look *"Looks good on device"*) |
| D-B2 | The pinch's approach retired (two fingers' gap no longer the approach, but under aligned faces)? | B2, B9 | retired — the approach by the band (A6, B6) |
| D-B3 | The orbit and the turn in the same frame? | B1 | yes — the point of the option; at one finger the orbit bit for bit |
| D-B4 | The band's edge: the right edge (the thumb of the hand holding the tablet) or the bottom? | §3 | ⏳ with §7's answer |
| D-B5 | A second press's tap rolls one stop? | B4 | yes (as `IN14`'s) |
| D-B6 | Under aligned faces, both fingers read together (slide, in / out, roll about the normal)? | B9 | yes |

## 7. ⏳ The deadband question (his word 2026-12-04)

*"I don't like the deadband: can it be something else: for example a UI on the screen (two arrows to show the approach with a zone to
click)? check literature."*

* The deadbands concerned: `motionDeadbandMm` 3.5 mm (a drag vs a tap; the pinch's latch, `pinchLatched`), the orbit's per-axis
  `orbitDeadbandMm` 2.3 mm (a band of dead travel each time an axis starts), the twist's (the roll).
* His proposal: the approach shown as two arrows (in / out) on the screen, with a zone to press — the mode chosen by WHERE the press
  lands (as §3 already does for the band), not by how far the finger has moved.
* ⏳ A literature check is under way (2026-12-04); its findings and the proposal follow here when they are back.
* ⛔ Limits kept: never a 3D orientation widget (two arrows for one distance are not one); no roll on screen; patent-free; on the
  device only.

## 8. Before any build

* His decisions §6 and §7 written here first (docs before build).
* Behind a switch, `0` = today's game; at `0` the replays bit for bit on `Scene_0`, `Scene_0bis`, `Scene_1`, `Scene_2`
  ([`ORBIT_GATES.md`](../../../scripts/probes/ORBIT_GATES.md)); the orbit's reference never regresses.
* The bench's vectors shown RED against the code before (rule 2); the queries charged (24 a frame, `RND10`).
* A queue row and its dossier, together, on his word (rule 5 of the router).
* ⛔ Closed only by his look on a real device (rule 5): touch cannot be tested with a mouse.
