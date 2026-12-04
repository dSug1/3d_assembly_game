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
  approach with a zone to click)? check literature."* → §7 (the literature checked 2026-12-04; the proposal §7.3; his word owed).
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
* **The band** — a strip along one edge of the screen (which edge: D-B4) — ≥ 20 mm wide, flush with the edge (§7.3; 14 mm until the
  literature of 2026-12-04).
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
| D-B4 | The band's edge: the right edge (the thumb of the hand holding the tablet) or the bottom? | §3 | the right edge, flush (§7.3: the bottom is Android's home, the left Safari's back) |
| D-B5 | A second press's tap rolls one stop? | B4 | yes (as `IN14`'s) |
| D-B6 | Under aligned faces, both fingers read together (slide, in / out, roll about the normal)? | B9 | yes |
| D-B7 | The approach as a zone with two arrows (§7.3): no latch, position along the edge, a speed at its end, a tap one step? | §7.3 | yes — his own proposal, as the literature shapes it |
| D-B8 | Dead travel replaced by a catch-up: the tap's filter, and the orbit's per-axis deadband (behind a switch, the orbit's reference kept)? | §7.2 | the tap's first; the orbit's on his look only |
| D-B9 | The roll's two-finger twist replaced — by what? ⛔ never an orientation widget | B8, §7.2 | ⏳ open: his word on a form (a one-finger turn about a shown pivot, or the zone's own control) |

## 7. ⏳ The deadband question (his word 2026-12-04)

*"I don't like the deadband: can it be something else: for example a UI on the screen (two arrows to show the approach with a zone to
click)? check literature."*

* The deadbands concerned: `motionDeadbandMm` 3.5 mm (a drag vs a tap; the pinch's latch, `pinchLatched`), the orbit's per-axis
  `orbitDeadbandMm` 2.3 mm (a band of dead travel each time an axis starts), the twist's (the roll).
* His proposal: the approach shown as two arrows (in / out) on the screen, with a zone to press — the mode chosen by WHERE the press
  lands (as §3 already does for the band), not by how far the finger has moved.
* ⛔ Limits kept: never a 3D orientation widget (two arrows for one distance are not one); no roll on screen; patent-free; on the
  device only.

### 7.1 The literature (checked 2026-12-04; full text read unless ⚠ = the abstract only; three figures re-read in the papers: Nacenta's, Vatavu's, Anthony's)

* **A mode held by the finger, not latched by its motion.** Sellen, Kurtenbach & Buxton, *HCI* 7(2), 1992: a user-maintained
  (spring-loaded) mode beat a latching one on mode errors and load. Li, Hinckley, Guan & Landay, CHI 2005 (10.1145/1054972.1055036): a
  button under the non-preferred hand the fastest mode switch (139 ms); press-and-hold the slowest (+282 ms: the pen kept within
  1.5 mm about 1 s); 93 % of the barrel button's errors a press made too LATE → a short grace in time, not a distance.
* **A threshold without dead travel.** Nacenta, Baudisch, Benko & Wilson, GI 2009: magnitude filtering with a CATCH-UP zone (the
  object catches up with the finger, no travel lost) — unwanted rotation in 8 % of trials vs 98 % unconstrained, at no time cost
  (2,622 vs 2,629 ms); on-screen handles the slowest (3,482 ms). Schwarz, Hudson, Mankoff & Wilson, UIST 2010 ⚠: carry every reading
  of an input and decide late.
* **The control's form.** A finger on glass suits position control (Zhai & Milgram, VRAIS 1993 ⚠). Holding a key for a constant
  speed was more than 5 s slower than position control at equal error (Benko & Feiner, Balloon Selection, 3DUI 2007). For long
  travel, a proportional rate (the displacement sets the speed) was the fastest and preferred (Enriquez et al., TVCG 2024,
  10.1109/TVCG.2024.3456154). Depth is the hardest axis to drive by screen motion (Au, Tai & Fu, CGF 31(2) 2012). Arrows as
  feedback, red at an intersection (LTouchIt, Mendes, Lopes & Ferreira, ACE 2011); a gesture's effect shown before it (OctoPocus,
  Bau & Mackay, UIST 2008).
* **Where.** The thumb of the hand holding the tablet (BiTouch and BiPad, Wagner, Huot & Mackay, CHI 2012 ⚠). Targets FLUSH with the
  edge: inset ones doubled the misses, 99 % of them in the gap (Anthony et al., *Pers. Ubiquitous Comput.* 18(6) 2014, ages 7 – 10
  and adults). An edge-started mark still needs a crossing threshold (Jain & Balakrishnan, CHI 2012).
* **Children.** Ages 3 – 6: a tap 98.7 %, a single-touch drag 88.1 % on a tablet, a two-handed drag 53.7 % (30.7 % on a tablet);
  20 mm targets, accepted within 23 mm (Vatavu, Cramariuc & Schipor, *IJHCS* 74, 2015). Ages 2 – 3: two-finger rotation and the long
  press the worst — a long press fails because they drag about the entry point (Nacher et al., *IJHCS* 73, 2015). 6.35 mm targets
  missed about 30 % at 7 – 10 (Anthony).
* ⚠ **Patents flagged** (not a legal clearance): US 11,243,680 (edge activation bars) — to be read before an edge zone is built;
  US 9,542,068 (a finger's orientation chooses the axis) — not used here.

### 7.2 What it answers

* **The approach needs no latch**: the zone chooses the mode where the finger lands, for as long as it is down (spring-loaded) — the
  pinch's 3.5 mm latch goes with the pinch's approach (D-B2).
* **A tap vs a drag on open glass keeps a threshold** (children drift at the landing; Android's own slop, 8 dp), **but not its dead
  travel**: the catch-up (Nacenta), or the drag started at once and taken back if it ends as a tap (Schwarz).
* **The orbit's per-axis dead travel** → a magnitude filter with a catch-up. ⚠ The orbit is the reference: behind a switch, the replays,
  his look.
* **The roll's twist** is the worst-measured gesture for children: replaced, not re-tuned (D-B9).
* **Two hands at once** succeed about half the time at 3 – 6: every two-press drive must also work one press after the other — the
  re-grip (M1) already allows it.
* ⚠ **The edges belong to the systems** ([`BROWSER_GUARDS.md`](BROWSER_GUARDS.md)): Android's gesture navigation takes an inward swipe
  from the left or right edge as Back, its bottom edge is home; Safari swipes back from the LEFT edge (gone when the game starts from
  its home-screen icon).

### 7.3 The proposal (PROPOSED 2026-12-04 — his word owed: D-B7 – D-B9)

| element | proposed | from |
|---|---|---|
| the approach zone | a strip FLUSH with the RIGHT edge (the thumb of the hand holding the tablet), its hit area to the glass's edge, ≥ 20 mm wide (the band of §3), the middle half of the edge's height | Anthony, Vatavu, BiTouch |
| the arrows | two: in (up), out (down), ≥ 15 mm each; always drawn, faint; lit while the zone is held; red when the piece touches; the piece's line of approach shown while held | LTouchIt, OctoPocus, Sellen |
| its drive | a press in the zone = the approach at once (no latch); a drag ALONG the edge = position control from the first mm (the catch-up for the tap's filter); held at the strip's end = a proportional speed; a tap on an arrow = one step (no study found: an inference); contact by the capture | Balloon, Enriquez, Nacenta |
| never | an inward swipe (Android's Back); the bottom edge (home); the left edge (Safari's back) | Android, `BROWSER_GUARDS.md` |
| the other deadbands | a tap vs a drag: the filter kept, the catch-up for its travel; the orbit's: a magnitude filter + catch-up, behind a switch; the roll's twist: replaced (D-B9) | Nacenta, Schwarz, Nacher |

## 8. Before any build

* His decisions §6 and §7 written here first (docs before build).
* Behind a switch, `0` = today's game; at `0` the replays bit for bit on `Scene_0`, `Scene_0bis`, `Scene_1`, `Scene_2`
  ([`ORBIT_GATES.md`](../../../scripts/probes/ORBIT_GATES.md)); the orbit's reference never regresses.
* The bench's vectors shown RED against the code before (rule 2); the queries charged (24 a frame, `RND10`).
* A queue row and its dossier, together, on his word (rule 5 of the router).
* ⛔ Closed only by his look on a real device (rule 5): touch cannot be tested with a mouse.
