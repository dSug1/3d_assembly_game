# RND9 — The close-in pace by the place: the close-in gain from the LOCAL lever

> **STATUS** · ⏳ **QUEUED 2026-12-03** — his word: *"uneven speed close in: capture in md files for future improvement build"*. Nothing built.
> **NEXT** · on his word: the study (the lever read at a place of the charts; what it changes on `Scene_1`'s cube), then the build behind a switch.
> **LAST VERIFIED** · measured 2026-12-02 night on `dfc04b03` (`scripts/probes/s2_walks.mjs`, seed 1; `s2_pace.mjs`).

## The finding — F-N1 ([`SCENE_2_REWORK.md`](../../30_OBJECTS_3D/spec/SCENE_2_REWORK.md) §4.7)

Close in, the gizmo's pace under the finger varies with the faces it crosses. The orbit on charts gives each face its angles by its normals (a
column's yaw, a cap's tilt); the close-in gain (`closeInGain`, `src/input/assembly_orbit.ts`; [`CLOSE_IN_CONTACT.md`](../../40_RENDER_SCENE/spec/CLOSE_IN_CONTACT.md)
§8) turns the orbit's degrees into the gizmo's millimetres with ONE lever, the assembly's radius (`st.asm.radius`, `src/render/pointer_wiring.ts`).
Where the faces are about the assembly's size (`Scene_1`'s cube) the pace is even. On `Scene_2`'s plinth a 27 mm corner facet takes the yaw of a
515 mm side, the 58 mm side band half the pitch:

* under the finger, close in: 0.5 – 10.6 mm a frame by the place (dx 5.2; dy 0.5 – 10.6 on the tilted top);
* bursts of 10 – 16 mm a frame across the chamfer levels.

## The proposal (not built)

The close-in gain read from the LOCAL lever — the millimetres the gizmo moves per degree of the orbit WHERE IT IS (the place under the gizmo, read
from the chart) — instead of the assembly's radius, so that at contact a mm of finger moves the gizmo ≈ `orbitContactMmPerMm` mm on any face.

## The constraints

* ⛔ The orbit is CLOSED (`RND5`; the reference [`CAMERA_FOLLOWS_GIZMO.md`](../../40_RENDER_SCENE/spec/CAMERA_FOLLOWS_GIZMO.md) §20): this changes
  `Scene_1`'s close-in feel — behind a switch, 0 = LIVE, `Scene_1` / `Scene_0` / `Scene_0bis` bit for bit at 0 (the replays); his look on the device at 1.
* The coast records what the drag applies ([`SCENE_WORKFLOW.md`](../../20_GAME_RULES/spec/SCENE_WORKFLOW.md) §10.3 C11): the local gain goes into the
  coast's record too.
* One owner: the gain stays ONE function (`closeInGain`), its lever an input — no second gain on speed (`CLOSE_IN_CONTACT.md` §7).
* The far orbit unchanged (the gain exactly 1 from `orbitGainFullM` out).
* ⛔ No drawing around it: parts are drawn for the part, never for the pace ([`PART_AUTHORING.md`](../../30_OBJECTS_3D/spec/PART_AUTHORING.md) §6.4 D17).

## The gates

* `s2_pace.mjs` on `s2_walks.mjs`'s itinerary, the same seed: the pace's spread by the place close in, before → after; `Scene_1` alike.
* Vectors RED first: a small facet and a large face give the same mm per mm of finger at contact.
* The replays bit for bit at 0; the zone probes; `npm run verify`.

## Dated entries

* **2026-12-02 night** — found by the walks (`SCENE_2_REWORK.md` §4.7 F-N1); not built (D-N3: it moves the reference).
* **2026-12-03** — his word: *"uneven speed close in: capture in md files for future improvement build"* — the row written; the rules
  `SCENE_WORKFLOW.md` §10.3 C12, `PART_AUTHORING.md` §6.4 D17.
