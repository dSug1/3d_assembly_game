# THE SCENE WORKFLOW — from an object to a playable assembly level, for ANY new scene

> **STATUS** · ⛔ **PROPOSED 2026-11-12, NOT APPROVED** · **OWNS** · the stages every new assembly scene goes through, what each stage produces, who
> decides at each gate, and the template of the ASSEMBLY PLAN
> **READ IF** · you are starting a new scene, or about to model, import or script the parts of one
> **LAST VERIFIED** · 2026-11-12 (branch `1.0.124from1.0.121-Added_scene_2`) · ⭐ §7 (the playability amendments) APPROVED 2026-11-16, to be tested
> ⭐ §8 — the check *can every part reach its seat?* — ✅ BUILT 2026-11-17 as a script for ANY scene's `.glb`, run on `Scene_2`
> ⭐ §9 — ⛔ THE RULE (the owner, 2026-11-17): what the orbit's surface rebuild teaches about a scene becomes a CHECK run in this workflow
> ⭐ §10 — ⛔ THE RULE (the owner, 2026-11-22): every lesson of the surface work becomes a RULE of construction (§10.3) or of drawing
> (`PART_AUTHORING.md` §6.4), written so a script can apply it — the input of the scene's and the parts' automated construction
> ⭐ §11 — ⏳ THE AUTOMATION LOOPS (the owner, 2026-11-23): every check run with no hand step — what exists, what each loop lacks (OWED)

> *"I think we first need to draft an assembly plan how the player would build the assembly. That will determine how to geometrize the parts, how to
> draw them and their supporting surfaces in blender, etc. Propose a workflow which could be adopted for any new scene and which will be captured in
> the tiered md files."* — the owner, 2026-11-12. ⭐ Written for ANY scene; its first application is `Scene_2` (`30_OBJECTS_3D/spec/SCENE_2_ASSEMBLY.md`), which binds no other.

## 0. ⭐⭐ The principle — the PLAY decides the GEOMETRY, never the other way

A part's collision pieces, its flat faces for the gizmo, its seating points and its goal all exist to serve ONE thing: the step in which the player
places it. So the steps are written FIRST, on paper, and approved; the geometry is DERIVED from them; nothing is modelled for the game before.
⭐ Everything a stage produces has ONE home (a constant in one place — `CONSTRAINTS.md` §4): the plan names every part, face and connector once, and
every later stage uses those names.

## 1. The stages

| | stage | produces | decided by | gate |
|---|---|---|---|---|
| **W0** | **The brief** | the object; its reference (a sheet, a preview, photos); what the level is FOR; ⭐ its SCALE — the assembled object about `Scene_1`'s cube (§4); the phone's limits (§4) | the owner | the owner's go |
| **W1** | ⭐⭐ **THE ASSEMBLY PLAN** (§2) | the parts catalogue and the steps, on paper, in the scene's spec (§5); a sketch per step where needed | Claude drafts, the owner decides | ⛔ **the owner's approval** — nothing after it starts before |
| **W2** | **The geometry spec** | per part, DERIVED from the plan: what the render mesh shows, its collision pieces, its flat faces (the face proxy), its connectors, its goal; the naming | Claude, from the plan | the owner's approval (the conventions once for all scenes; a scene's sheet each time) |
| **W3** | **The Blender build** | ⭐ STEP BY STEP: a RE-RUNNABLE script (`Assets/Blender/scripts/build_<scene>.py -- --step N`) rebuilding the `.blend` up to the plan's step N, then the FINISH PASS (hidden faces, duplicates, auto smooth — every object), a preview render and the CHECKS each run (§3; `PART_AUTHORING.md` §4) | Claude builds a step; the owner looks; changes go into the script | ⛔ each step's checks clean AND the owner's look in Blender before the next step; ⭐ once the scene is built, BEFORE the export, the three checks of `PART_AUTHORING.md` §4.3 — the geometry review, the motion run (with `animation_golden.json`), and ⛔ the OWNER's review of the face proxies and ghosts for playability |
| **W4** | **The export and the import** | the `.glb` — the build's last step, READ BACK (`PART_AUTHORING.md` §4.4: one file, every part's subtree, `extras`, +Y up, one-sided); the loader reads it and REFUSES, named, what breaks a convention (`3D4`) | Claude | ⭐ the check *can every part reach its seat?* PASSES on the exported file (§8); vectors on the loader; the import of the slice |
| **W5** | **The level data** | the scene file (`src/content/<scene>.ts`): the boot layout, the plan's steps as DATA, the rig, the lights | Claude | vectors: the plan's rules (§2.3) checked on the data |
| **W6** | **The headless proof** | probes walking EVERY step: the orbit from the boot to the goal, the seat, the capture, the solver's budget per frame, screenshots | Claude | every step reached, budget kept |
| **W7** | **The device look** | — | the owner | ⛔ **closes the scene** (rule 5) |

⭐⭐ **A VERTICAL SLICE FIRST**: three or four parts (the base, one host, one part that inserts, one that rests) go through W1 – W7 before the rest of
the catalogue does. A broken convention then costs four parts, not the scene. ⭐ Then the scene widens step by step, a device look on each widening.

⭐ (2026-11-16) **The playability amendments** (§7, approved, to be tested; NOT built): W1 writes each part's PLAYABILITY BRIEF; W3's gate adds
the checks B1 – B6 (failing the run); W4 / W5 re-verify them at import.

⭐ **Going back is normal**: a step that fails at W6 or W7 goes back to W1 (the plan changes) or W2 (the geometry changes), never patched at W5 —
*no heuristic pile-up* (`METHOD.md`).

## 2. ⭐⭐ W1 — THE ASSEMBLY PLAN (the template)

### 2.1 The parts catalogue

| id | name | role | kind | symmetry | boot | notes |
|---|---|---|---|---|---|---|
| e.g. `P01` | base | **PRE-PLACED** (frozen: the ground of the assembly) | — | — | its goal | |
| `P02` | peg + collar | **PLACEABLE** | `peg` (4 interchangeable) | about its axis | the tray | one part: the collar is not placed on its own |

* **role** — PRE-PLACED (in its goal from the start; frozen or not), PLACEABLE (the player brings it), or a SUBASSEMBLY (several meshes moving as one
  part — the granularity decision, per part).
* **kind** — interchangeable copies fill each other's slots (`FinalPose.kind`, `D183`).
* **symmetry** — the turns that look the same at the goal (`GoalSymmetry`; a new one is a new rule, written here first).
* **boot** — where the part starts (a tray, heaps — `DEMO_SCENE.md`'s ways), and how it lies there. ⭐ A known way, `Scene_2`'s choice: the
  demo's HEAPS (`DEMO_SCENE.md` §2bis) — dropped and settled, the next part to place on top, ⭐ ONE HEAP PER TYPE of part (the owner: *"keep the
  same types of parts close together … so it reproduces the classification by color of the demo scene"*), as the demo's one per colour. ⭐ A part does NOT start on its seating face (the owner,
  2026-11-12: *"I want to keep the same feel as the demo scene"*): turning it onto its seat is the player's work.

### 2.2 The steps

| step | part | host(s) | seat: part face ↔ host face | approach | turn at the goal | gizmo route | orbit centre | after | notes |
|---|---|---|---|---|---|---|---|---|---|
| e.g. 3 | `P04` shaft | `P03` frame | its two journals ↔ the frame's two saddles | straight down, 30 mm | fixed by its flats (1 way) | the frame's top face, then into the saddles | the frame's top centre | 2 | |

* **host** — the placed part(s) it rests on or goes into.
* **seat** — the pair of FLAT faces that touch at the goal (or the connector pair): their normals anti-parallel (`30_OBJECTS_3D/INDEX.md` rule 1).
  ⭐ The part's seat face is its RESTING face while it is orbited (as the green piece's largest face is today).
* **approach** — the last straight move into the goal: its axis and length (an insertion: the depth; a resting part: none). ⭐ An insertion often
  has ONE axis only (where the opening, the part's own shape and what it seats on line up): the plan NAMES it, and W2 designs for it the FACE the
  part slides on to reach the opening and the flat seat at the end (`Scene_2`'s pistons — `30_OBJECTS_3D/spec/SCENE_2_ASSEMBLY.md` §2.6).
  ⭐ An insertion is driven by the APPROACH (A + dy: the held part straight along the gizmo's face normal toward the gizmo) — so it needs a GHOST face
  at the opening's goal depth for the gizmo to stand on (`30_OBJECTS_3D/spec/PART_AUTHORING.md` §3), and, when the play is a few millimetres, a way to
  hold the gizmo on the opening's axis at its mouth (`SCENE_2_ASSEMBLY.md` §2.9). ⛔ And the WHOLE part must fit the opening along that axis — every
  end of it, measured on the reference's numbers (rule 2).
* **turn at the goal** — how many orientations fit (the twist; a symmetry).
* **gizmo route** — the faces of the assembly-so-far the orbit runs over to reach the goal: they must be EXPOSED faces at that step.
* ⭐ **orbit centre** — where the orbit's CENTRE is for that step (the owner, 2026-11-12: *"each time we seat a part, we will need to redefine the
  center of the orbit or give the possibility to the player to modify the center of the orbit because the seating of the next part may require to
  orbit around another position for the center"*): one centre for a whole assembly (`Scene_1`'s boot centre, `Scene_0`'s heptagon's) cannot serve a
  part whose goal is at one end, inside a bore or under an overhang. The plan names, per step, the centre the orbit should go round — the host's, the
  seat's, the opening's — so it can be REDEFINED automatically when the previous part seats; ⭐ and the game gives the PLAYER a way to move it (a
  gesture, the queue's `IN10` — orbit about a chosen point — and the camera's centre blend, so the change is eased, never a jump). ⚠ Both are
  requirements for the queue (§2.4), not built.
* **after** — the steps that must be done before (a partial order: several orders may be valid).

### 2.3 ⛔ The rules a plan must pass (on paper at W1; as vectors on the data at W5; as probes at W6)

1. **An order exists** — the `after` graph has no cycle; every host is pre-placed or placed at an earlier step.
2. **Access** — at its step, a part's way in (the approach, and the orbit's route before it) is not closed by a part placed before: nothing is placed
   INSIDE what is already closed. ⛔ Checked ON THE REFERENCE's NUMBERS at W1, not on the picture — the WHOLE part's sweep along its approach, every
   end of it (`Scene_2`, 2026-11-12: an approved plan slid each piston in sideways at its bank's split; the numbers showed the rods' other ends inside
   the crankcase, below its split — `30_OBJECTS_3D/spec/SCENE_2_ASSEMBLY.md` §2.7). ⭐ (2026-11-16, §7) Run as a script: B4, the goal's ENTRY SET at
   its stage — empty fails, small warns. ✅ (2026-11-17) BUILT, run on the exported `.glb`: §8.
3. **A seat for every step** — a flat face on the part and one on the host, anti-parallel at the goal.
4. **The gizmo can reach it** — every face of the route is an exposed face of the assembly at that step (the face map is built from the EXPOSED faces —
   `POLAR_ORBIT_CLEANUP.md`, R1). ⭐ (2026-11-16, §7) "Exposed" = reachable from outside, on the parts taken together (S22) — B2 run as a script.
5. **A step is one action** — a part too small to orbit on its own (a cap, a screw) belongs to a subassembly; a step the player cannot see is
   redesigned (the camera, the order) or removed.
6. **The phone's budget** (§4) — counted for the worst step: the bodies and collision pieces near the held part at its goal.
7. **Symmetries and kinds declared** — every interchangeable part and every look-alike turn is in the catalogue, never discovered at the device.
8. **The end** — what "assembled" means (every placeable part in its goal), and what the level end shows (a reward: `LEVEL_END.md`).
9. ⭐ **An anchor** — at least ONE part is PRE-PLACED at boot, in its goal (the owner, 2026-11-12: *"we always need to have a first part pre-placed at
   boot otherwise the player could choose whatever position in the scene and the goals would not be matching"*): the goals are absolute poses, so
   the first placed part must not be free to land anywhere.

### 2.4 What the plan is NOT

⛔ Not the geometry (W2): it names faces by what they ARE (*"the bearing saddles"*), not by mesh. ⛔ Not the code: what the game must GAIN for a plan
(a sequence of orbited pieces, a new symmetry, an insertion) is listed in the plan as a requirement for the queue, and built only when approved.

## 3. ⭐ W2 / W3 — what the geometry carries (the conventions to be written once)

Derived from the plan, per part — the conventions for every scene are [`../../30_OBJECTS_3D/spec/PART_AUTHORING.md`](../../30_OBJECTS_3D/spec/PART_AUTHORING.md) (⛔ proposed; the face proxy's rules not written yet), in short:

* **the render mesh** — the look, what a finger taps;
* **the collision pieces** (`UCX_<part>_NN`, `30_OBJECTS_3D/spec/BLENDER_COLLISION_AUTHORING.md`) — only as many as the steps' insertions need;
* **the face proxy** (`UFM_<part>`) — the part's REAL OUTER SURFACE, SIMPLIFIED, where the plan's SEATS and GIZMO ROUTES are: as close to the real surface as it can be while flat and few; no false gap, no crack, nothing floating, nothing unreachable, ⛔ no face DOUBLED (a SEAT — two parts' faces pressed together, facing back — is expected: listed, skipped by the game once seated) — checked by the PROXY SANITY (`PART_AUTHORING.md` §3 item 3, ✅ adopted);
* ⭐ **metadata** (a label, a number, a sign) — its OWN object, `metadata = true`, so the game can hide it (`PART_AUTHORING.md` §3 item 1bis);
* **the connectors** — an empty per seat (position, outward normal, twist reference), named after the plan's step;
* ⭐⭐ **a part going INTO a hole or a recess** (the owner, 2026-11-13: *"the ghost face shall be aligned with the outer face … Then, we will create a special snap to plunge the pistons inside the cylinder hold … In such case, the ghost face shall always be a face aligned with the assembly face where the hole exits"*) — its host's ghost floor lies IN THE PLANE WHERE THE HOLE EXITS, flush with the host's outer face, filling the opening; the part rests there and the game's PLUNGE snap (⛔ to build — `00_CORE/QUEUE.md`) carries it down onto its seat (`PART_AUTHORING.md` §3 items 3 and 4);
* **the goal** — the authored pose (the `.blend` is authored assembled); the boot is level data.

⭐ The CHECKS (W3), printed by every run of the build for the steps built so far — the procedure and the table: `PART_AUTHORING.md` §4: the size;
each seat (its two markers coincident, anti-parallel); each WAY IN (the part's collision pieces swept back along its approach against every earlier
part); ⭐ a CONTROL that must read BLOCKED (the part pushed past its goal) — else the check is blind. A skipped check is announced (`METHOD.md`).

## 4. ⛔ The limits every plan is written against

* ⭐⭐ **THE SIZE OF `Scene_1`'s CUBE** — the complete assembly's overall dimensions are similar to `Scene_1`'s cube assembly (4.9 × 4.83 × 4.83
  units: 0.49 × 0.483 × 0.483 m; `Scene_0`'s heptagon fills the same box), the owner, 2026-11-12: *"the overall dimensions of the engine complete
  assembly shall be similar to the cube assembly of scene 1, because all the inputs and behaviors and sliders have been taylored on these
  dimensions"* — the orbit's rings, the zoom, the gizmo's ease, the close-in tilt's 0.6 m, the face map's thresholds, the camera's distances were all
  tuned on that size; a scene far larger or smaller would need them all re-tuned. ⭐ Set at W0 (the scene's scale), checked at W2 (the assembled
  bounding box against the cube's) and at W6 (measured on the built scene).
* ⭐⭐ **THE FACE MAP's TWO THRESHOLDS — no face the orbit runs on or seats on at them** (the owner, 2026-11-12: *"if 45 degree deck is a problem,
  capture in the md files to avoid such inclination and increase or decrease the inclination"*): ① a face becomes a TOP / BOTTOM cap only beyond
  **45° of elevation** (`input/face_map.ts`, `buildFaceMap`'s `capOf`: `> π/4 + 1e-12`) — a face AT 45° is classified by rounding; ② faces facing the
  same way within **20°** (`MAP_AXIS_DEG`, the merge) become ONE facet — two faces the player must reach separately cannot be that close. ⭐ So a face of
  a gizmo route or a seat keeps **≥ 15° from 45° of elevation**, and faces that must stay apart are **≥ 30° apart**; where the reference puts one at a
  threshold, the scene's geometry is TILTED off it at W1 / W2 (`Scene_2`: its 90° V → 120°, its decks 45° → 30° — `30_OBJECTS_3D/spec/SCENE_2_ASSEMBLY.md`
  §2.10). ⚠ Reasoned on the code; measured on the built scene at W6. ⭐ (2026-11-16, §7) They bind the ROUTE and SEAT faces (the contour's
  facets), not every real face — B6 paints what stands at a threshold.
* **24 gap queries a frame** — the solver's budget (the owner tests on an iPhone): few bodies near the held part, few collision pieces each.
* **Few parts** — every part is a step; the level's length and the phone's cost both grow with them.
* **Patent-free methods only.**
* **Rule 5** — a scene, a slice, a widening is closed by the owner's look on the device, never by a green suite.

## 5. Where each scene's documents live

* A scene's brief, plan and geometry sheet: `30_OBJECTS_3D/spec/SCENE_<N>_ASSEMBLY.md` (e.g. `SCENE_2_ASSEMBLY.md`), pointed at by `30_OBJECTS_3D/INDEX.md`.
* The conventions every scene's parts follow: `30_OBJECTS_3D/spec/PART_AUTHORING.md` — ⛔ never restated in a scene's file.
* The level as played (its menu entry, its boot): `20_GAME_RULES/spec/GAME_STRUCTURE.md` §7.
* The Blender files and scripts: `Assets/Blender/World<N>_Scene<M>_<name>/`, registered in `30_OBJECTS_3D/spec/BLENDER_ASSETS.md` §1.
* What the game must gain: a row in `00_CORE/QUEUE.md`, once approved — never a second list.

## 6. ⭐⭐⭐ THE PLAYBOOK — the steps as followed for `Scene_2` (2026-11-12 – 13), to reuse for the next scene

> *"update the md files with the steps we follow, so that next time I create a new scene I can use that to speed up things"* — the owner, 2026-11-13

⭐ A RUN-SHEET, in order: what to do, what to ask, what closes each stage. The rules live above (§1 – §4) and in `PART_AUTHORING.md`; this section only
says WHEN. ⛔ Each ⛔ GATE is the owner's — nothing after it starts before it.

### 6.1 Setting up

1. **A branch for the scene** — a worktree is optional (`Scene_2` was built in `../3d_assembly_game-scene2` beside the main folder's work, then merged
   `--no-ff` into it and the worktree removed: `node_modules` checked for links first — `git worktree remove` follows a junction).
2. **The menu entry first** — an EMPTY scene in the level menu (`src/content/scene_<n>.ts`, `worlds.ts`, `GAME_STRUCTURE.md` §7): the floor, lights,
   rig and play volume read from `SCENE_1` (never retyped), so the level boots from day one.
3. **The scene's spec file** — `30_OBJECTS_3D/spec/SCENE_<N>_ASSEMBLY.md` (§5), with the owner's words quoted as they come.

### 6.2 W0 – W2: on paper

1. **W0 — the brief**: the object and its reference (`Scene_2`: the owner's glass V6 sheet and HTML preview); ⭐ the SCALE at once — the assembled
   object about `Scene_1`'s cube (§4); the reference's units → `unitM` (`Scene_2`: 0.14 m a unit).
2. **W1 — the plan** (§2's template): the catalogue, the steps, the nine rules checked ON THE REFERENCE'S NUMBERS. ⭐ Ask the owner the decisions the
   plan turns on, numbered (`Scene_2`'s D1 – D4: how the block splits, the anchor, look-alike parts, the boot). ⭐ Check the face thresholds (§4) on the
   reference — tilt off 45° here, not later (`Scene_2`'s 90° V → 120°). ⛔ **GATE: "plan approved".**
3. **W2 — the geometry sheet**: per part its look, collision pieces, face proxy and ghosts, seat markers, goal (`SCENE_2_ASSEMBLY.md` §6 is the model).
   ⛔ **GATE: "sheet approved".**

### 6.3 W3: the Blender build, one step at a time

1. **The script** — `Assets/Blender/scripts/build_<scene>.py -- --step N` (`build_engine.py` is the model to copy): rebuilds the `.blend` up to step N,
   the finish pass, a preview render, ⭐ every check of `PART_AUTHORING.md` §4.2 printed. ⚠ Blender runs are HEAVY: started on the owner's go only.
   ⭐⭐⭐ **THE FRONT, from step 1** (the owner, 2026-11-13: *"this is the camera viewing the front of the assembly. this is how the final assembly
   will be placed, this is how we built in blender. this is how I setup the lights and the environment. Therefore, if anything is not in line,
   everything has to be yaw rotated so it matches this"*): the scene's front is chosen in Blender (`Scene_2`: +X, the flywheel's end) and declared
   in the scene (`model.frontDeg`, the model's frame); the game's camera BOOTS and RESETS facing it (`core/scene_dims.ts` `bootYawForFront` — the
   glTF reader mirrors x), the key light is set relative to that camera, the boot heaps stand in the half toward it, the goal is as built. ⛔ Never a
   global yaw: `Scene_2`'s camera booted a quarter turn off its front, the heaps followed the camera into the front's right half.
   ⭐⭐ **FROM STEP 1, THE GAME'S STAGE IN THE `.blend`, AT THE GAME'S SCALE** (the owner, 2026-11-13: *"I can see the floor is much larger in blender
   compared to the assembly than what it is in the scene of the pipeline"* — `Scene_2`'s preview floor was 24 units, 3.4 m at 0.14 m a unit, for the
   game's 2 m: every look until the export judged the engine against a floor 1.7× too big):
   - **the FLOOR is DESIGNED in the scene's Blender file and EXPORTED** (`FLOOR`, a child of the root, role `floor`, never a part): the game's size in
     reference units = **its metres / `unitM`** (`Scene_2`: 2 m / 0.14 = 14.29), its colour (`Scene_1`'s sand yellow), ONE FACE facing up with a
     ONE-SIDED material — invisible from below by itself (Blender's backface culling, the game's). The game draws it INSTEAD of the level's floor body
     (whose collision and rules stand) and applies the floor's rules to it: hidden from below (`D128`), its top face's contour shown then (`D196` — a
     contour cannot be a material: the game draws it from the mesh's own vertices, `render/model_import.ts`). Its corners: the scene's choice
     (`Scene_2`: r = half the plinth's corner radius, 0.165);
   - **the game's ENVIRONMENT as the world** (`Assets/Environment/sky_sand.hdr`, §6.4 item 3) and **the colour transform Standard** (Babylon has no
     tone mapping; Filmic washed the floor's yellow to cream), the viewport in Material Preview with the scene's world and lights;
   - ⛔ **checked**: the floor's size × `unitM` = the game's floor (2.000 m) — before the first look, not at the export.
   - ⭐⭐ **WHERE EACH THING IS MADE — ONE SOURCE EACH** (the owner, 2026-11-13: *"do we need to work the environment, the lighting, etc. directly in
     blender …, or does it need to be made in the babylon/ts pipeline ?"* → *"do it"*). What a `.glb` carries is made in Blender; what it cannot carry
     is made in the game and MIRRORED into the `.blend` by the build, read from the game's files (never retyped):

     | What | Made in | The other side |
     |---|---|---|
     | shapes, collision, proxies, markers, the FLOOR | the `.blend` (the build script) | the game reads the `.glb` |
     | materials (colour, metallic, roughness, alpha, textures) | the `.blend` — Principled's glTF inputs only (sheen, specular tint … are dropped) | the `.glb` |
     | the ENVIRONMENT (the sky the metal reflects) | ONE image, `Assets/Environment/sky_sand.hdr` (`scripts/gen_sky_hdr.mjs`) | both load the same file |
     | the LIGHTS (spots, directional, ambient fill), the background, tone mapping, contact shadows, the environment's strength | the GAME's data (the scene's `lighting`, `envIntensity`) — shadows, the auto-shadow switch and the frame budget depend on them | the build MIRRORS them as Blender lights and world (`build_engine.py`: "the GAME's lighting mirrored") |
     | shadows, tone mapping, the contour seen from below | the game | Blender: Standard colour; the rest not shown |

     ⭐ The conversions (Babylon's PBR on the `.glb`): a directional of intensity I → a Blender sun of strength I (both apply Lambert's 1/π); a spot → its URP intensity at the
     bodies' mean, Babylon's physical falloff I/d² in metres → a Blender spot of power 4π·I / `unitM`²; the ambient fill and the sky → the world's
     light, the camera seeing the background colour; positions (−X, Y, Z) / `unitM` (Babylon's glTF reader mirrors x); the sky's panorama mirrored
     (Mapping y × −1). ⚠ Eevee approximates Babylon (reflections, soft shadows): the look in Blender is close — ⛔ the game's look is the judge.
     ⭐⭐ **THE SCENE SETUP, in full — `40_RENDER_SCENE/spec/SCENE_SETUP.md`** (the lighting's fields, the mirror, `Scene_2`'s cream studio). ⭐ To set a
     scene's atmosphere: proposals rendered in Blender from the reference (`atmosphere_proposal.py`, renders only), ⛔ GATE: the owner picks one;
     then its numbers go into the scene's `lighting` (the game) and the build mirrors them — compared against the chosen render from its camera.
2. **One step a round** — build step N, the checks clean, ⛔ **GATE: the owner's look in Blender**; his changes come back either as words or as edits
   in his own copy of the `.blend` (`<scene>_owner.blend`): READ them (the file's numbers), carry the RULE into the script, never the hand-dragged number
   (§4.1 of `PART_AUTHORING.md`); a request that breaks a rule (a scale that bends the V) is asked, not taken.
3. **Every finding the owner makes that a check missed → a new check AND a planted control** (`CHECK_CONTROLS=1`: each must be CAUGHT), and the
   mistake written into `PART_AUTHORING.md` §3's list (ⓐ … ⓜ) — so it is caught by the script next time, not by the owner.
4. **Before the export** — the three checks of `PART_AUTHORING.md` §4.3: the geometry review, the motion run (`animation_golden.json` if the object
   moves at the end), ⛔ **GATE: the owner's review of the face proxies and ghosts** (`review_proxies.py`, the review `.blend`).
5. **The export** — the last step: one `.glb`, read back by the script (§4.4). ⭐⭐ Then **the check *can every part reach its seat?*** on
   that file (§8: one command, about a minute, no Blender) — ⛔ **GATE: PASS, and each warning read with the owner** (a NARROW part is an
   insertion: it has its ghost and the plunge, or it is widened). ⭐ Every check born later from the orbit's surface rebuild joins this gate
   (§9). Commit the `.blend`, the script, the `.glb`, the previews.

### 6.4 W4 – W7: into the game — ⭐ a VERTICAL SLICE first (§1)

1. **Choose the slice with the owner** — the anchor, one part resting on it, one INSERTED, one more if cheap (`Scene_2`: the plinth (pre-placed), the
   lower case, the crankshaft (plunged into the tub), the pulley (pushed onto the crank's end)). ⛔ **GATE: "slice ok".**
2. **W4 — the loader** (decided 2026-11-13: Babylon's own glTF reader `@babylonjs/loaders`, Apache-2.0, the same version as `@babylonjs/core`): the
   `.glb` read in `src/core` from its JSON (the conventions checked, every refusal NAMED, vectors on the real file and on broken copies), meshes made in
   `src/render`, with a debug view of the collision pieces, the face proxies and the markers.
3. ⭐⭐ **THE FINAL STAGE — the WHOLE scene assembled, in the game** (the owner, 2026-11-13: *"probably good to have a look at the scene in its final
   stage because that's the goal the player has to achieve. That will settle dimensions and scales, lighting, background, etc."*): every part at its
   goal, on the floor, under the scene's lights and background, the camera's rig round it — what the player builds toward. ⭐ Settled here, once: the
   SCALE (`unitM`; against `Scene_1`'s cube, §4), where it stands on the floor, the LIGHTS and SHADOWS, the BACKGROUND, the materials as Babylon draws
   them (glass, chrome, wood; the axes and nothing inside out). ⛔ **GATE: the owner's look** (the browser, then the device).
   ⭐ Found at `Scene_2`'s look (2026-11-13), for every scene: **(a) metal is BLACK without an environment** — a metallic material shows only what
   it reflects; Blender's viewport lights it with a studio image, the game had none. The fix: an environment made for the game, no third-party image,
   no network — `scripts/gen_sky_hdr.mjs` writes `Assets/Environment/sky_sand.hdr` (512 × 256 Radiance RGBE, run-length coded, ≈ 63 KB: a light grey sky tinted blue — the owner: *"the sky is too blue"* —,
   a small bright sun 40° up, warm sand below), loaded by `render/model_import.ts` as a prefiltered `HDRCubeTexture` (`scene.environmentTexture`;
   it lights the glTF's PBR materials only, not drawn as a background); its strength the RENDERING slider **environment** (`envIntensity`, 0 – 3).
   **(b) look with the debug layers** (the `model layers` slider): the look against its collision pieces and proxies — `Scene_2`'s showed two valves
   off their collision: exported in an animation frame, not the goal (`PART_AUTHORING.md` §4.4 item 5).
   ⭐⭐ **(c) THE FRAME RATE, measured here** (the owner, 2026-11-13: *"so this becomes part of the pipeline"*): the four toggles (contact shadows ×
   shadows) on the desktop GPU AND the phone, the table filled; the scene's contact shadows BAKED per part and per pair (switched on when seated, any
   order), the shadow map drawn on events, the model frozen, the quality ladder — `40_RENDER_SCENE/spec/SCENE_SETUP.md` §6. ⛔ **GATE: the table filled,
   the phone at its ceiling or the gap named.** ⭐ During play (W5) the shadows follow the assembly by events — the shadow map on a caster's change, the
   contact shadows on a change of the SEATED set (pick-up, seat, undo, reset): `SCENE_SETUP.md` §6.4, to wire in the playable slice.
4. ⭐⭐ **THE BOOT STAGE — the parts laid out where the player finds them** (the owner: *"also good to have a look at the scene in its boot stage so we
   can lay the parts properly"*): the anchor at its goal, every other part in its boot place (`Scene_2`: the HEAPS, one per type of part, a part never on
   its seating face — `SCENE_2_ASSEMBLY.md` D4), reachable by the orbit, inside the play volume, in view from the boot camera. ⛔ **GATE: the owner's
   look** — the RULE is level data, so it is tuned here before any part is played. ⭐⭐ The layout is DRAWN AT EVERY BOOT from the rule (a new
   seed each game — the owner: *"otherwise the parts will always be the same order game after game"*): `core/boot_heaps.ts` `bootFromModel` from
   the `.glb`'s collision pieces (the hull's stable faces, a drop until contact, the demo's rules, ≈ 0.5 s); a scene gives its heaps by type, its
   anchors, its areas' arc — ⭐⭐ centred on the scene's FRONT (below), the front half —, ⛔ NO STACKING (`maxStack: 1`; the owner, 2026-11-14:
   *"do not allow the pieces to stack at all at boot time"*), ⭐ a PERIMETER round the anchors no part crosses (`anchorMargin`; `Scene_2` 1 unit) and a margin before the floor's
   edge (`floorMargin`; `Scene_2` 0.2 unit) (`src/content/scene2_boot.ts` is the model); `?bootSeed=N` replays; the LEVEL slider **model stage** shows boot / final;
   the tests check the rules on several seeds (`SCENE_2_ASSEMBLY.md` §2.5). ⭐ **Browsing at boot** — the SCENE ORBIT (the four rings, the centre moved by a press; ⛔ no approach — distinct from the PIECE ORBIT, the polar
   and tilted-poles orbits wired to the part in hand, with no centre moved by a press: `SCENE_2_ASSEMBLY.md` §5 item 7): before a part is in hand, EVERY PRESS on a part
   or the floor (the press that drives the orbit) moves the orbit's centre there — proportionally to the finger's travel, arriving
   after a set travel (12 mm) — so the player can peep at the heaps (`SCENE_2_ASSEMBLY.md` §5 item 7).
   ⭐⭐ **THE ANIMATIONS** (the owner, 2026-11-14: *"animations when something move or appear or disappear so the game is dynamic … as per the 12
   principles of animation by Frank Thomas and Ollie Johnston"*): what the GAME moves on its own — an appearance, a landing, a seat's snap, a reset,
   the level end — is animated by `40_RENDER_SCENE/spec/ANIMATION.md` (the principles as applied, the timing table, the curves engine-free and
   tested, the end pose exact); ⛔ never what the finger drives (the orbit, the held part, the browsed glide: by position). A scene lists its own
   (`Scene_2`: the boot's POP AND TUMBLE, `SCENE_2_ASSEMBLY.md` §2.5; every scene: the IDLE ORBIT); ⛔ the floor never animated; each a removable
   MODULE (`ANIMATION.md` §6). ⛔ **GATE: the owner's look on the device** — an animation is tuned by eye; his example videos read frame by frame.
   ⏳ **TO DO — A LOADING INDICATOR** (the owner, 2026-11-14: *"if the scene requires a certain time to load, we will later make a button with a
   slider to show the scene is loading"*): when a scene's model takes a noticeable time to load (the `.glb` fetch, the boot layout ≈ 0.3 – 1 s, the
   contact file), a button with a progress slider shows it, then gives way to the boot animation — ⭐ proposed: a boot-task registry every module
   registers its work in, ONE "boot ready" event that reveals the scene and starts the animations (`ANIMATION.md` §4).
5. **W5 — the PLAYABLE SLICE: the level data and what the game must gain**: the slice's parts as bodies (the anchor frozen, the others placeable), the
   boot layout from item 4, the steps as data; the plan's requirements for the game (`SCENE_<N>_ASSEMBLY.md` §5 — `Scene_2`: every part orbited in turn,
   the plunge snap, a ghost read only for its part, a seated face skipped, the orbit's centre per step) built as needed by the slice, each with its vectors.
   ⭐ (2026-11-14) the play loop for every scene — the pick, the put-down, the two orbits, the step after a snap: [`PICK_AND_PLACE.md`](PICK_AND_PLACE.md);
   the placed parts rebuild the face map at each snap. ⏳ **MAKING A PART AN ORBITED PIECE** (its collision pieces, face proxy and quads, goal, symmetry,
   lift) is to be written HERE as a procedure while walking it on `Scene_2` (the owner: *"we will create a proper workflow for that at the same time as
   we prototype our scene 2 so we can define the workflow by walking it ourselves"*).
6. **W6 — the headless proof**: probes walking the slice from boot to goal (`scripts/probes/`), the budget per frame. ⚠ HEAVY: on the owner's go.
   ⭐ (2026-12-03, his word: *"so future scene workflows and blender workflows do not repeat them"*) **THE WALKS**: a player's itinerary on the
   slice, every frame recorded, the same boot seed (`bootSeed`) before and after a change — far out round every level face and side; close in on
   each (a tilt made, the gizmo moving, no frame at the orbit's LIMIT, the coast never faster than the finger); the piece turned far and close in;
   its faces tapped and double tapped (one face, one turn); a seat tried, and a seat MADE — the view upright after it (C14,
   `s2_seat_view.mjs`) — `s2_walks.mjs` and `s2_pace.mjs` the model
   (`scripts/probes/ORBIT_GATES.md`, its last section): §10.3 C8 – C13's checks. ⚠ A probe's press starts inside the canvas and clear of the piece.
7. **W7** — deploy on the owner's word; ⛔ **GATE: the owner's look on the device** closes the slice. Then widen a step at a time, a look each.

### 6.5 Each round, whatever the stage

* `npm run verify:quick` before every commit (the full `verify` in CI); md, commits, deploys only when the owner asks; stage files by path.
* Record the owner's words in the scene's spec, the status in ONE line of `CLAUDE.md` / `QUEUE.md` (their byte budgets: move old lines to `history/`).

## 7. ⭐⭐ THE PLAYABILITY AMENDMENTS (2026-11-16) — ⭐ **Approved by the owner 2026-11-16 — TO BE TESTED, may be reversed**

> The owner's aim (2026-11-16): *"we shall amend the blender object building workflow to make sure that any surface built in blender is built with consideration of the playability of the game, therefore in consideration with the rules we are specifying here."* — and his approval of the recommendation (2026-11-16, [ORBIT_SURFACE.md](../../40_RENDER_SCENE/spec/ORBIT_SURFACE.md) §8 Q7): *"I agree with the recommendations, although they shall be later tested and could be reversed if the testing shows they need to be reversed."*
> ⛔ **SPECIFIED, NOT BUILT**: neither the Blender scripts nor the game-side checks below exist yet — ⭐ but B4's computation, BUILT 2026-11-17
> as a script run on the exported `.glb` (§8; its colours in Blender and its vector per scene are not). The rules they serve and their reasons:
> [ORBIT_SURFACE.md](../../40_RENDER_SCENE/spec/ORBIT_SURFACE.md) §2.5 (the entry set), §2.7, §7bis; the checks in full: [`../../30_OBJECTS_3D/spec/PART_AUTHORING.md`](../../30_OBJECTS_3D/spec/PART_AUTHORING.md) §6.

### 7.1 W1 — the PLAYABILITY BRIEF each part carries from the plan

Written at W1, beside §2.2's step, ONE home, exported as glTF `extras` so that Blender and the game read the same facts:

| field | what | by default |
|---|---|---|
| `after` | its stage: the parts placed before it (the partial order; each placement its own stage) | §2.2's *after* |
| the entry set | computed (below); `entry_narrow` — the directions the level means; `entry_small` — a goal whose set is small (a bore, a keyed slot) | nothing stated |
| `mates_with` | its seat pairs, on each `MC_` marker | §2.2's *seat* |
| its resting faces | the faces it rests on while held (its resting proxy) | the seat face (§2.2) |
| the faces later parts need | the routes of later steps over it — the faces B3 and B5 must find landable | §2.2's *gizmo route* |

**A goal's ENTRY SET** (the owner, 2026-11-16: *"a goal can have multiple entry directions: for example a goal when a piece rests on a plane can be accessed from all the directions paralel to the plane, unless you call the plane the "direction". A hole can be entered from both sides."* — and: *"there are infinite directions for the set down: any clear path towards the goal (=no collision in-between the piece and the piece as seated in the goal) can be travelled by the piece from any orbit angle: this is not one set-down."*): one definition — **the directions along which the part,
withdrawn from its seated pose, touches no placed part**; forward, in his words, any clear path from any orbit angle with no collision between the
piece and the piece as seated. A region of the sphere of directions, usually a continuum (a piece resting on an open plane: about half the
sphere); a hole open both ends: its axis in both senses; a blind hole: its axis from the open side; a tight slot: a single direction. ⭐ By
default the author states NOTHING: it is computed (B4). The brief may NARROW it (`entry_narrow`: how the level means the part to be placed) and
MARKS a goal whose set is small (`entry_small`: a bore, a keyed slot) — those are the goals a level can make unreachable. A ghost (the
pre-insertion pose) only where the set is narrow, computed per axis and sense.

⚠ §2.2's *approach* column names ONE axis; under this amendment it is the narrowing the plan means (`entry_narrow`), and an insertion's axis is a
small entry set (`entry_small`): B4 reports both.

### 7.2 W3 — the checks B1 – B6 at the gate

Each runs at every build (per step), PAINTS its result on the faces in the review `.blend`, prints a verdict and FAILS the run when its pass rule
fails, with its planted control in `CHECK_CONTROLS` (`PART_AUTHORING.md` §6). **First**: B1 (closed convex collision pieces, the proxy on them,
facing out), B2 (exposed per stage = reachable from outside), B4 (the entry set per goal and stage: empty fails, small warns — never fails).
**Once the landing map exists** (the game's L2, [ORBIT_SURFACE.md](../../40_RENDER_SCENE/spec/ORBIT_SURFACE.md) §5.1): B3 (where each held piece first touches, per stage) and B5 (the coverage: every
exposed face that is no place, with its reason). B6 (features at a threshold) beside them. The owner's proxy review (`PART_AUTHORING.md` §4.3
item 3) gets their colours.

### 7.3 W4 / W5 — the re-verification at import

At load, a `src/core` checker beside `readModelCatalog`: B1's subset (convex, closed, the budget, the proxy planar and outward). In vectors on each
scene's `.glb` (W5): B2 on a coarse grid; B4's sweep with the game's GJK over the `UCX_` pairs, the seat pairs from `mates_with`; B3 the game's own
function. Each new vector shown failing first (`CLAUDE.md` rule 2).
⭐ (2026-11-23, S5 — `../../40_RENDER_SCENE/spec/ORBIT_SURFACE_PART_CHECKS.md`) **B1 BUILT on the game's side**: `src/core/part_checks.ts`, run on any
scene's `.glb` by `npx vite-node scripts/surface/check_part_solids.ts -- <scene.glb>` (PASS / FAIL, every finding named) at the export gate (§6.3
item 5), and as vectors on `Scene_2` (`part_checks.test.ts`); its drawing rules D4 – D7 (`PART_AUTHORING.md` §6.4). At load: ⏳ its cheap subset (it
takes 5 s in full on `Scene_2`, the coverage the heavy part) — printed, never a refusal, until `Scene_2` passes or its findings are answered.
⭐ **B2 BUILT** the same day (`exposedPerStage`, a 4 mm grid, the floor solid): the map per stage — each proxy face exposed, glued, buried or sealed
— printed by the same script, a vector on `Scene_2` (a seat that seals a face shows: E03's nose under E17); with it B1i (D7, PROPOSED).
⭐ **THE PROXY RULES** (`../../30_OBJECTS_3D/spec/PROXY_AND_COLLISION_RULES.md`, DECIDED 2026-11-23) — packet 1 in the same script and its verdict:
R7 one face a node, R3 no travelled face under 10 mm (a riser information), R4 30° apart and none near 45°, R2 a proxy ON its real face (a
resting proxy and a cap virtual); his three shapes its clean reference parts.
⭐ **Packet 2** (`proxy_cover.ts`, the same script and verdict, ≈ 58 s on `Scene_2`): R1 the outer surface (the render closed at ρ) COVERED, R1b every
cavity deeper than its mouth is wide and every undercut CAPPED (amber: information), R2 every edge shared, a cap's rim on the real edges.
⭐ **Packet 3** (`collision_cover.ts`, the same script and verdict, ≈ 26 s on `Scene_2`): C-R2 the collision pieces within τc of the render both ways
(a curve by the angle rule's ring, its geometric sagitta exempt), the resting candidates (none: a finding).

### 7.4 The design-for-playability checklist (whoever draws a part)

→ `PART_AUTHORING.md` §6.3 (ten lines, each traced to its rule).

## 8. ⭐⭐ THE CHECK *CAN EVERY PART REACH ITS SEAT?* (2026-11-17) — ✅ BUILT as a script, for ANY scene; first run on `Scene_2`

> *"can you keep the scripts you used to check Scene_2: can every part reach its seat? I want to do that systematically for any new scene I will
> create. Therefore, this should be part of the blender workflow. Can you integrate this check in the workflow md file, and keep the scripts as
> permanent so they can be re-used later on next time I create objects and scene in blender ?"* — and: *"instead of "scene2_...", rename the
> script as "check_parts_reach_their_seat..." so we know what the script is about when we re-use it later on"* — the owner, 2026-11-17.

### 8.1 What it answers, and when it is run

For every part the player places, at its stage of the plan (the pre-placed parts and every part placed before it, all at their goals): **is there
a straight way for the part into its seat?** It computes the goal's ENTRY SET (§7.1): the directions along which the part, withdrawn from its
seat, never sinks into a placed part. It is rule 2 of §2.3 (Access) and the check B4 (`PART_AUTHORING.md` §6), run on the scene's exported
`.glb` — on its `UCX_` collision pieces, with the game's own readers and the game's own contact rule. Nothing of the game is changed by it.

**When:** ⛔ at the end of W3, on the `.glb` just exported and read back (§6.3 item 5), BEFORE anything is imported in the game; and again
after ANY change of a part's collision pieces, seat markers or ghosts, or of the order of the steps. ⭐ A failure goes back to W1 (the order,
the plan) or to W2 / W3 (the geometry) — never patched in the game (§1: *going back is normal*).

### 8.2 How to run it

```
npx vite-node scripts/surface/check_parts_reach_their_seat.ts -- Assets/Blender/<the scene's folder>/<the scene>.glb
npx vite-node scripts/surface/check_parts_reach_their_seat.ts -- <the scene>.glb <a plan file>.json     # with a plan file (8.3)
SENS=1 npx vite-node scripts/surface/check_parts_reach_their_seat.ts -- <the scene>.glb                 # + the contact tolerance at 0.3 m and 3 m of camera
SELF=1 npx vite-node scripts/surface/check_parts_reach_their_seat.ts                                    # the check's own self-checks alone, a few seconds
```

One process, one core, no browser, no Blender; `Scene_2` (17 parts): 50 – 85 s. It prints a table, each part's detail and a **VERDICT**, and
saves them (`parts_reach_their_seat.txt` and `.json`, in the system's temp folder or in `OUT=<folder>`). Its exit code: **0 PASS** (warnings
allowed), **1 FAIL**, 2 no file given — so a build script or a gate can call it.

### 8.3 What it reads — the `.glb` says everything; a plan file is optional

| what | read from the `.glb` | a plan file may override it |
|---|---|---|
| the ORDER the parts are placed in | each part's `step`, then its id; each placement is its own stage (parts of one step: in id order) | `"order": ["P02", "P03", …]` — every placeable part, once |
| the PRE-PLACED parts | `frozen` (the anchor, rule 9): placed from the start | — |
| each part's shape | its `UCX_` collision pieces, at its goal pose | — |
| each part's WAY IN | the normal of its own seat marker — the `MC_` marker that MEETS a placed part's marker (a seat pair: the two coincident and anti-parallel); where a ghost with a PLUNGE is authored for the part, the marker that ghost lands on | `"parts": { "P03": { "marker": "MC_P03_rest", "says": "down its bore" } }` |
| its ghosts | every ghost authored for the part with a plunge: its axis and depth, compared with what the collision pieces say | — |

⭐ So for a new scene nothing is typed by hand: the conventions of `PART_AUTHORING.md` §3 (the `step`, the seat markers in pairs, the ghosts)
are what the check reads. A plan file is needed only (a) to try ANOTHER order, or (b) when a part has several seats on placed parts in
different directions and no ghost — the check then warns *"its way in is not named"*.

### 8.4 How to read the result

Per part: its **flag** (`open`, `NARROW`, `EMPTY`), the share of all directions that are free, its widest opening in degrees, whether its way in
is free, and its ghosts' authored plunge against the computed one. Then the verdict's lines:

| the line | what it means | what to do |
|---|---|---|
| **FAIL — SHUT** | no straight direction out of the seat is free at that stage: the part cannot be placed in that order | change the order (W1) or the geometry (W2) |
| **FAIL — its way in is BLOCKED** | the way in the scene names (the seat marker, a ghost's plunge, the plan file) runs into a placed part, though other directions are free | the marker, the ghost or the order is wrong: W2 / W3 |
| WARN — NARROW | the part enters only within a few degrees of one axis (its widest opening under 10°) | meant (a bore, a keyed slot): it needs a ghost at the opening and the PLUNGE (§3) — the line says when none is authored; not meant: widen it |
| WARN — its ghost plunges A mm, the pieces clear after C mm | the authored plunge and the collision pieces disagree by more than 1 mm | look at the seat marker, the ghost and the `UCX_` pieces against the drawn part |
| WARN — free, but only N° from a blocked direction | a tight approach on a part that is not an insertion | the owner's look |
| WARN — touches no placed part / sits INSIDE a placed piece | at its goal the part floats, or its collision pieces overlap a placed part's | the goal pose or the pieces |
| WARN — its way in is not named | several seats, no ghost | name one in a plan file |
| WARN — CONTROL | pushed past its seat, the part meets nothing | a through opening — else the check does not see this seat |

⭐ **The control** (*a check never seen failing is not trusted*, `PART_AUTHORING.md` §4.2): at every run each part is also pushed PAST its seat
along its way in, and that must read BLOCKED — the verdict line counts them (`Scene_2`: 16 of 16).
⚠ The thresholds are the check's own, NOT decided constants of the game: NARROW under 10°, a piece "beside" the way out within 10 mm, a
ghost off by more than 1 mm (the owner's word on the first two is owed, `ORBIT_SURFACE_BUILD.md` §2).

### 8.5 What it does not check, and where it lives

**Not checked** (the script says so at every run): whether the GIZMO can bring the part to where its way in starts (⭐ 2026-11-24: read by the
landing check, `check_where_each_part_lands.ts` — B4's second half, `ORBIT_SURFACE_PART_CHECKS.md` §17); the DRAWN meshes — only the `UCX_` pieces are read (B1); ways in that need a TURN (straight withdrawals only, the part at its
goal's orientation); other orders than the one run; the floor and the play volume.

**`Scene_2`'s result** (2026-11-17): PASS — no goal shut, every way in free, the six pistons NARROW, 19 warnings →
[ORBIT_SURFACE_SCENE2_ENTRIES.md](../../40_RENDER_SCENE/spec/ORBIT_SURFACE_SCENE2_ENTRIES.md). ⭐ Shown failing: with a head placed BEFORE its
bank's pistons (a plan file's `order`), the run FAILS — those three pistons SHUT, blocked by the head.

**The code** — `scripts/surface/`: `check_parts_reach_their_seat.ts` (the run and the verdict), `check_parts_reach_their_seat_geom.ts` (the
geometry: exact, no time step), `check_parts_reach_their_seat_selfcheck.ts` (14 known answers). They import the surface study's sphere and
shapes from `scripts/probes/surface_study/`: that folder stays with them. ⚠ `npm run verify` does not cover scripts: after any change to
these three, run `SELF=1` and rerun `Scene_2` (its figures are in the document above).

⏳ **Still owed** (§7): the check at EACH build step — the `.glb` exists only at the export, so the build script of the next scene must write a
provisional `.glb` per step for it; its result painted on the faces in the review `.blend`; a vector per scene at W5; and *"a direction starts
at a place the gizmo reaches"*, once the landing map is wired.

## 9. ⛔ THE RULE — WHAT THE ORBIT'S SURFACE REBUILD TEACHES ABOUT A SCENE BECOMES A CHECK RUN IN THIS WORKFLOW (2026-11-17)

> *"capture in the md files that any findings we learn from the orbit's surface rebuild needs its check to be integrated in a check script to be
> run as part of the scene workflow. check_parts_reach_their_seat was the check script for the orbit chart to make sure each part reaches its
> seat. we can develop a check script to checks all the findings we will learn from the orbit's surface or use the same script and extend its
> scope."* — the owner, 2026-11-17.
> (The reach check was born in the orbit's SURFACE work — its package S0 — not in the charts' rebuild: `ORBIT_SURFACE_BUILD.md` §7.)

### 9.1 The rule

Whatever the orbit's surface rebuild teaches about how a scene's parts must be drawn, ordered or marked — from a study, a package, a walk or
the owner's look on the device — is not left as a sentence in a document. For each finding:

1. **A check, in a check script** that reads the scene (its exported `.glb`, with the game's own readers — §8 is the model) and says PASS,
   FAIL or a warning in plain words.
2. **Run in this workflow**, at the gate of the export (§6.3 item 5), for EVERY new scene — and rerun on the scenes already built.
3. **Shown failing once** (a planted control or a scene changed on purpose — *a check never seen failing is not trusted*, `PART_AUTHORING.md`
   §4.2), and its thresholds read from the game's files, never retyped.
4. **In the same change as the finding's record**, and a row in THE LEDGER — `ORBIT_SURFACE_BUILD.md` §8: the finding, what a scene must
   satisfy, its check, built or owed. ⛔ A finding whose check is not built yet is listed there as OWED — never dropped.

It is §6.3 item 3 (*every finding the owner makes that a check missed → a new check and a planted control*) widened from the Blender
build's own checks to everything the surface rebuild learns.
⭐ (2026-11-22) §10 adds the step BEFORE the check: the lesson's RULE of construction or drawing, in a form a script applies.
⭐ (2026-11-23, S5's lesson — ⛔ CORRECTED the same day, his question *"why your previous check failed to identify this issue and I had to tell
you?"*, `../../40_RENDER_SCENE/spec/ORBIT_SURFACE_PART_CHECKS.md` §11) **A check tests what a part is FOR, both ways; when it flags every part,
the conflict goes to the owner — it is never narrowed until it passes.** (1) B1 tested the proxy ON its solids only; no rule said which of the
solids' faces a proxy must cover — so a missing face was invisible. Write the rule from what READS the data (the face map, the gizmo) first.
(2) The first coverage check flagged all 17 parts of `Scene_2`; it was narrowed until it found something on the plinth (its corners) and that
was reported as his issue — it was not (the plinth's sides had no proxy at all). A check that flags everything means the RULE is undefined or
the FILES break it: ask which. And a check meant to catch the owner's known defect is verified on THAT defect, as he describes it.

### 9.2 What counts — read as follows (Claude's reading, to correct)

* **A finding about the SCENE** (a part's shape, its collision pieces, its seat markers and ghosts, the order of the steps — what changes from
  one scene to the next): a check of the scene, by this rule.
* **A finding about the GAME's code** (how the gizmo, the landing or the collision behaves): golden vectors, as always (`CLAUDE.md` rule 2) —
  a scene check cannot stand in for them.
* **A rule of the game whose result depends on a scene's shape** (a groove too narrow for the piece, a face at a threshold, a mouth's lip, a
  face too small to land on): BOTH — the vector for the rule, and a scene check that reports WHERE a scene has that shape, so that it is seen
  at the export gate and not first on the device.

### 9.3 One script or several — ✅ DECIDED 2026-11-24: ONE command, each check its own file (built)

The owner left both ways open (above): a script for all the surface's findings, or `check_parts_reach_their_seat.ts` with a wider scope.
**Proposed (Claude), his word owed when the second check is built:** ONE command to run at the gate, giving one verdict for the scene; behind it
each check stays its own file, named after the question it answers — as he asked for the first (*"so we know what the script is about when we
re-use it later on"*) — so widening the scope does not make that name untrue. Until then the gate runs §8's command.
⭐ (2026-11-23) The loops that will run them with no hand step — and what each lacks: §11.
⭐ **(2026-11-23 night) THE ONE COMMAND BUILT on this proposal** (his *"continue building the orbit's surface pipeline"*; ✅ his word on §9.3
2026-11-24, *"do 1, 2 and 3 and 5 as you recommend"*: kept as built): `npx vite-node scripts/surface/check_scene.ts -- <scene.glb> [<plan.json>]` runs each check as its own file and process, prints
one table and one VERDICT, exits 0 PASS · 1 FAIL · 2 NOT READ (`SELF=1`: its own controls). `Scene_2`: the reach PASS (48 s), the parts FAIL
(100 s) → FAIL, exit 1.

## 10. ⛔ THE RULE — EVERY LESSON OF THE ORBIT'S SURFACE WORK BECOMES A RULE OF CONSTRUCTION OR OF DRAWING, WRITTEN SO A SCRIPT CAN APPLY IT (2026-11-22)

> *"also, make sure that you capture in the md files that any lesson learned in this orbit's surface work is captured for the scene construction workflow or the blender drawing workflow, so that later on I can automate the construction of the scene and the drawing of the parts in blender with rules which have incorporated those lessons learned."* — the owner, 2026-11-22.

⭐ §9 makes a lesson a CHECK: it proves that a scene was built right. This section makes it a RULE: it says how to build it right — the input of
the generator he means to write (the scene constructed, the parts drawn in Blender, by scripts). A check without its rule finds the fault after
the drawing; a rule without its check is a wish (`LESSONS_CARRIED.md` §2). Each lesson gets both.

### 10.1 The rule

For every lesson the orbit's surface work learns — from a study, a package, a walk, a replay of his play records, or his look on the device:

1. **A RULE in its workflow**, by what it governs:
   * **construction** — what a scene is made of and in which order: the plan's steps and stages, what is pre-placed or frozen, what a scene may
     cost (its pieces, its budgets), where the parts boot → this file, §10.3 (beside §2.3's rules for a plan);
   * **drawing** — what a part's geometry carries: its collision pieces, face proxies, ghosts, seat markers, its entry, its sizes against the
     pieces it meets → `PART_AUTHORING.md` §6.4 (beside §6.3's checklist);
   * both, when the lesson binds both.
2. **In the form of §10.2**, so that a script can apply it without a person reading the prose.
3. **Its check** by §9 (the proof that a scene obeys the rule), and its row in THE LEDGER — `ORBIT_SURFACE_BUILD.md` §8, whose column *its
   rule* names it.
4. **In the same change as the lesson's record.** ⛔ A lesson whose rule cannot be written yet (a threshold undecided, a behaviour not yet seen
   in the game) is listed OWED in its register, never dropped. A rule the testing reverses is marked REVERSED and kept — the record
   (`METHOD.md`: *retractions are kept on purpose*).
5. **Every package's brief ends with it** (as §9's does): *"what did this teach about how a scene must be built or a part drawn? → its rule
   (§10), its check, its control, its ledger row"*; a builder with nothing to add says so.

### 10.2 The form of a rule — what a generator needs

| field | what it says |
|---|---|
| **id** | `C`n (construction, §10.3) or `D`n (drawing, `PART_AUTHORING.md` §6.4); never renumbered |
| **lesson** | what was learned, and where (the package, the finding, the ledger row) |
| **stage** | where it applies: W1 (the plan), W2 (the geometry sheet), W3 (the Blender build), W5 (the level data) |
| **reads** | the data it applies to — the plan's fields, the playability brief (§7.1), the parts' `UCX_` pieces, proxies, markers |
| **parameters** | each with its unit and its ONE home — a game constant READ from the game's files (`units.ts`, `gestureConfig.ts`), never retyped (as B6 reads its thresholds, `PART_AUTHORING.md` §6.1); a value not yet decided is marked PROVISIONAL, with whose word it waits for |
| **the rule** | in the imperative, testable: what the generator must produce, or must never produce, and the tolerance of "produced" |
| **its check** | the §9 check that proves it, and its planted control |
| **status** | OWED (the lesson recorded, the rule not written) · WRITTEN (here, in this form) · APPLIED (a build script follows it) · AUTOMATED (the generator derives it with no hand step) · REVERSED |

⛔ A judgement no script can make (*"reads well on the glass"*) is not a rule: it is written as a question for the owner's look (W3's review,
`PART_AUTHORING.md` §4.3), with what a script can measure beside it.
⭐ §7's playability amendments (2026-11-16) and `PART_AUTHORING.md` §6.3's checklist are the first lessons of this kind, written before this
rule; each line is put into this form when a build script first applies it.

### 10.3 The construction rules — the register

| id | lesson (where) | stage | reads | parameters (unit, home) | the rule | its check | status |
|---|---|---|---|---|---|---|---|
| **C1** | A part placed after what closes its seat cannot be placed (S0; `Scene_2`'s first plan slid the pistons in sideways; ledger row 1) | W1, W5 | the plan's order (each part's `step`; the frozen parts pre-placed); the parts' `UCX_` at their goals | the sphere's sampling (`ENTRY_SPHERE_N`, the study's, `scripts/probes/surface_study/`); the contact skin (`collisionSkinMm`, `gestureConfig.ts`, mm on the glass, converted as `collision_wiring.ts` does) | order the steps so that at each part's stage its goal's entry set is not empty and contains the way in the plan names; a part that closes another's seat comes after it | `check_parts_reach_their_seat.ts` — FAIL: SHUT, way in BLOCKED (control: a head before its pistons) | WRITTEN (= §2.3 rule 2); checked |
| **C2** | The landing map's cost grows with the placed parts' convex pieces (S1: 36 – 270 ms a direction for a whole map on `Scene_1`; ledger row 7) | W2, W5 | the placed set's convex pieces, per stage | the size of a stage's sums, machine-free (`sumsSize`); ⏳ the budget PROPOSED: no stage larger than `Scene_1`'s (36 boxes × the green piece) | keep every stage's sums (the placed pieces × the held part's, their half-spaces) within the budget — `Scene_2` reaches 3 203 × (S10, ledger row 7) | `check_landing_cost.ts` (S10, 2026-11-24; information) | PROPOSED — the phone's measurement |
| **C3** | The orbited piece's collision ignores every FROZEN body, and `Scene_2`'s plinth is frozen (read in the code at the S1 review; ledger row 6) | W1, W5 | the plan's frozen parts | — | ⏳ to write once seen in the game: only the floor frozen, or the game's rule changed | ⏳ none yet | OWED — later, with `Scene_2` (`ORBIT_SURFACE_BUILD.md` §2bis) |
| **C5** | ⭐ (2026-11-24, S8; ledger row 22) ten `Scene_2` ways in start at no place of the game's face map — E06 once E05 stands, the pistons and heads 4.6 mm short | W1, W2 | the plan's order, the seat faces' normals, the parts placed between a seat face and the outside | the merge angle (20°, `facetMergeDeg`) | at its stage a part's way in starts on a facet of the face map over its seat: no part placed before it stands between its seat face and the outside 30° or more off that face; a bore's mouth inside its deck's facet; ⭐ (2026-11-25, C24) a part WIDER than the facet it rests on too: its seat's centre over that facet, never past its edge ([R-W](../../40_RENDER_SCENE/spec/ORBIT_SURFACE_WIDE_PIECE.md) 4) (⏳ PROPOSED — his word) | B4's second half (`check_where_each_part_lands.ts`; V10) — information | PROPOSED |
| **C4** | The readout and the footprint support read each placed part as ONE convex body (S2's build, 2026-11-22; ledger row 10) | W2, W5 | a data scene's bodies (`src/content/<scene>.ts`) | — | author a part as data only when it is convex — a box, a prism, a frustum (`PART_AUTHORING.md` §2); anything else is a Blender part with `UCX_` pieces | ✅ (2026-11-23) THE FORMAT itself: `parseSceneDescriptor` admits only a box, a frustum, a regular prism (tipped or not) — each convex by construction — and refuses the rest (its vectors); its GUARD `tests/data_parts_convex.test.ts`: every registered scene's body one of those kinds, no field outside them (a new kind fails it until its convexity is proved — the planted controls) | APPLIED (the format) — its check BUILT |
| **C6** | ⭐ (2026-12-01, his report on `Scene_2`: *"some of the faces of the case render black instead of transparent"*) the scene's SLICE disposed the parts outside it WITH their materials — the glass is SHARED (the cases, the banks, the heads): the kept case lost it and drew in the default grey, opaque, its faces turned from the light black | W4, W5 (the model's load) | the model's meshes and materials | — | a slice disposes the parts outside it, NEVER a material a kept mesh uses (`render/model_import.ts`: `dispose(false, false)`, then the orphans) — a scene's materials may be shared freely (nothing to avoid in Blender) | the zone probe's `s2face`: *"the held case keeps its GLASS"*; `tests/scene2_held_case.test.ts` C6 (RED first) — ⭐ every new scene's probe checks its held parts' materials | ✅ BUILT 2026-12-01 |
| **C7** | ⭐ (2026-12-01, his report: *"the double tap to select the resting face is not working on the case piece"*) a tap on a held `.glb` part never found its face: the body's hand-built proxy mesh carries NO vertex normals (the hit's vertex normal null), and its triangles' winding, glTF's right-handed in Babylon's left-handed frame, turned the triangle normal INWARD (the face opposite the one tapped) | W5 (play) | a hit on a mesh the game builds itself (`makeModelBodies`'s proxies) | — | a hit on a hand-built mesh reads its TRIANGLE's normal (`getNormal(true, false)`), turned to face the camera's ray — never a vertex normal it may not have, never its winding | `s2face`: *"a single tap on a face of the held case rests that face"*; `tests/scene2_held_case.test.ts` C7 (RED first) — ⭐ every new scene's probe taps a face of each held part | ✅ BUILT 2026-12-01 |
| **C8** | ⭐ (2026-12-02, his report on `Scene_2`: *"during the orbit of the piece, if the orbit keeps long enough, at one point the perspective of the piece switches to another type of perspective"*) the glass case read INSIDE OUT, and flipped as it turned: the glass blends without writing depth, so what is drawn LAST lies on top — its triangles in the file's order, and its faces split into 2 – 7 meshes of one material (D15) that the engine sorts by their distance, their order flipping as the piece turns | W4, W5 (the render) | every transparent model mesh (its material's alpha under 1) | — | the glass drawn BACK TO FRONT: each transparent mesh's triangles sorted farthest first from the camera, re-sorted when the camera or the mesh moves (`core/depth_sort.ts`, `render/glass_sort.ts`); one mesh a glass part (D15) | `tests/glass_depth_sort.test.ts` (the sort; D15 on the scene's file) — ⭐ every new scene's glass: one primitive a part, sorted | ✅ BUILT 2026-12-02 |
| **C9** | ⭐ (2026-12-02, his report: *"when I double tap on the face … the piece rotates twice and this face as a result is not the final resting face"*) with the put-down gone (G0b), the held part's tapped face rests AT ONCE — so a double tap was TWO face taps, the second on the face then under the finger | W5 (play) | the taps on the held part | the double tap's window and slop (`doubleTapWindow`, `doubleTapSlop`) | the second tap of a double tap selects nothing: the first tap's face rests at once, the second is recorded (`taps.record`) and dropped | `tests/scene2_held_case.test.ts` C9; `s2_walks.mjs`'s double tap (one face, one turn) — ⭐ every scene whose single tap acts at once: its double tap is one action | ✅ BUILT 2026-12-02 |
| **C10** | ⭐ (2026-12-02, his reports on `Scene_2`'s plinth: *"the tilted-pole orbit is not working on the top face"*, *"an oblique view around a vertical rounded corner and the orbit does not work"* — `SCENE_2_REWORK.md` §4.7) a level face of the surface that is NOT a rectangle (the plinth's top: 12 sides, its rounded corners two facets each) took no square layout — close in no tilt, the orbit polar at its middle (the view spinning, the gizmo still); then a layout square to a SHORT chamfer made the corner facet beyond it the tilted chart's end, a pole | W2, W5 (the surface, close in) | the scene's level faces (the caps of its face map) | `CHART_LAYOUT_EDGE_SHARE` ¼ (`orbit_charts.ts`) | a polygon cap takes a layout square to each MAJOR edge direction (its edges ≥ ¼ of the longest direction's — D-T5 reopened); its chamfers stay SHORT (PART_AUTHORING D16) | `tests/orbit_charts_polygon_caps.test.ts`; `s2_walks.mjs` — close in on every cap a tilt made, the gizmo moving, no frame at the LIMIT — ⭐ every new scene with a level face walked so | ✅ BUILT 2026-12-02 |
| **C11** | ⭐ (2026-12-02, his *"does not respond well"* on `Scene_2`'s top — `SCENE_2_REWORK.md` §4.7 #4) close in, AFTER the finger lifted, the gizmo FLEW on (0.7 mm a frame under the finger, then 42 – 81 mm a frame): the orbit's coast replays what the drag RECORDED, and the pitch was recorded WITHOUT the close-in gain `kd`, added to the drag after the coast was built | W5 (play) | the orbit's drag and its coast (`pointer_wiring.ts`, `orbitInertia`) | the close-in gain (`closeInGain`; `orbitGainFullM`, `orbitContactMmPerMm`) | a gain added to the drag is added to what the coast records — the coast never faster than the finger's last pace (the code's, once, for every scene) | `tests/orbit_coast_close_in.test.ts`; `s2_pace.mjs` (the pace under the finger against the coast, per leg) — ⭐ every new scene's walks (§6.4 W6) | ✅ BUILT 2026-12-02 |
| **C12** | ⭐ (2026-12-02, F-N1 — `SCENE_2_REWORK.md` §4.7) close in, the gizmo's PACE varies with the size of the faces it crosses: the charts give every face its angles by its normals, and the close-in gain turns degrees into millimetres with ONE lever, the assembly's radius — on the plinth a 27 mm corner facet takes the yaw of a 515 mm side, the 58 mm side band half the pitch: 0.5 – 10.6 mm a frame by the place, bursts of 10 – 16 mm a frame across the chamfers | W5, W6 | the travelled surface's faces (the charts' columns and caps), their sizes side by side | `closeInGain`'s lever (`st.asm.radius`) | ⏳ OWED — [`RND9`](../../00_CORE/queue_notes/RND9.md) (his word 2026-12-03: *"capture in md files for future improvement build"*): the close-in gain from the LOCAL lever (the millimetres per degree of the place under the gizmo), behind a switch (0 = LIVE, `Scene_1` bit for bit); until then a scene with small faces beside large ones (a thin band, a rounded corner's chamfers) is uneven close in — MEASURED, never drawn around (PART_AUTHORING D17) | `s2_pace.mjs` — the pace by the place close in, its spread recorded at W6 (information until `RND9`) | OWED → `RND9` |
| **C13** | ⭐ (2026-12-02, F-N2; his word 2026-12-03 *"bottom face: face lying on the floor: keep as current"*) far out ONE drag carries the gizmo over the plinth's 58 mm side onto its BOTTOM, which lies on the floor (the far gain sweeps 180° of pitch in ≈ 90 mm of finger; a thin side takes almost none of it) | W2, W5 | the parts' faces lying on the floor (their proxy closed over the bottom too — PART_AUTHORING D10) | — | ✅ a part's face lying on the floor STAYS a place of the face map (as `Scene_0bis`'s bottom face): nothing to avoid in a scene, no rule keeping the gizmo off it; a dy brings it back up; ⛔ the FLOOR itself stays no part (never a place, a skin, a wall) | the walks' `DIAG=bottom` (the bottom's pole left by a dy) — ⚠ a press below the canvas lands on `<html>`: a "trap" that is the probe's | ✅ DECIDED 2026-12-03 (his word) |
| **C14** | ⭐ (2026-12-03, his report on `Scene_2`: *"when the case is seated, the camera moves strangely to a tilted view"* — `SCENE_2_REWORK.md` §4.8) after the seat the camera glided to the scene orbit KEEPING the piece orbit's up (horizontal over the plinth's top): the view rolled 109° for the rest of the level — the scene orbit's writer set the position and the target, never the up, and the switch blended to the up it read back off the camera | W5 (play) | the camera's up after every switch (a seat, a put-down, a reset) | — | every camera writer owns the WHOLE pose: the scene orbit writes the world's up (`applyCamera`, before the position); a switch blends between two poses each written whole — never one read back off the camera | `tests/scene_orbit_upright.test.ts`; `s2_seat_view.mjs` (the view's roll after the seat ≤ 1°) — ⭐ every new scene: a seat MADE and the view's roll read after it (§6.4 W6) | ✅ BUILT 2026-12-03 |
| **C15** | ⭐ (2026-12-03, his question on `Scene_2`: *"why I cannot always see the green and red contours?"* — `SCENE_2_REWORK.md` §4.9) every cast on a `.glb` part read the normal INWARD: its proxy was handed to the engine in the core's winding (outward by `cross(b − a, c − a)`), the engine's picking reads `cross(a − b, c − b)` — the section lines lifted 2 mm INTO the part, hidden by it; the gizmo's face normal inward everywhere (C7's tap guard the same root) | W4 (the scene's build) | every mesh the game builds for the engine from a core triangle list | — | a core triangle list handed to the engine REVERSED into its winding, in one place (`proxyMesh`); never a guard turning a normal toward the camera downstream | `tests/proxy_engine_winding.test.ts` (a ray from outside reads the outward normal) — ⭐ every new scene: the gizmo's normal read OUTWARD on a top and a side, the lines seen from above and from the side | ⏸ BUILT, PARKED 2026-12-03 (the close-in orbit re-studied on the right normal first, §4.9) |
| **C16** | ⭐ (2026-12-03, his report on `Scene_2`: *"during the piece roll, the isometric view changes"* — `SCENE_2_REWORK.md` §4.10) through a roll and a turn of the held case the camera slid along its line (105 / 138 mm at 2.3 m): it hangs behind the ring's place and looks at the gizmo's foot, both carrying the piece's lift at its pose NOW — a long piece's lift changes as it turns; the zone's offset held the drawn piece still | W5 (play) | every gesture that changes the held piece's pose in place (the zone's turn, roll, face tap, undo) | τ 120 ms (`PICTURE_HOLD_TAU_MS`); `zoneCameraHold` (1; 0 = before) | through the gesture the camera keeps the pose it was drawn with when it began, blended back to the picture's once it is over — never a pose read from the pose being changed | `tests/picture_hold.test.ts`; `s2_zone_view.mjs` (the camera ≤ 1 mm through a roll and a turn) — ⭐ every new scene: its LONGEST part turned and rolled, the camera read | ✅ BUILT 2026-12-03 |

## 11. ⏳ THE AUTOMATION LOOPS — every check run with no hand step (OWED; the owner, 2026-11-23)

> *"capture what is missing for that loop. capture that we will need to work on other loops to automatize the other checks as well (S6, etc.)"*
> — the owner, 2026-11-23, on the answer to his question *how are the part checks linked with the automated building of the scene and the parts?*

**A loop** = a generator (the scene constructed, a part drawn — §10) → the export (`.glb`) → the scene's checks on the EXPORTED file, with the
game's own readers and constants → STOP on a FAIL (an exit code ≠ 0, every finding named) → the rule or the file fixed → run again. The check is
the generator's test: it proves that what was generated obeys the rules (§10), and it catches a part drawn by hand that does not.
⛔ None runs with no hand step today: every check below is started by hand or by `npm run verify` on the scenes already built.

### 11.1 What exists (2026-11-23)

| the check | its file | where it runs today | its verdict | what its loop lacks |
|---|---|---|---|---|
| the reach (C1; B4's game side; S0 — §8) | `scripts/surface/check_parts_reach_their_seat.ts` | by hand at the export gate | exit 0 / 1 | called by no build; B4's *"a direction starts at a landing"*: the landing check (S8) |
| B1 the solids and the proxy on them (D4 – D6; S5) | `scripts/surface/check_part_solids.ts` (`src/core/part_checks.ts`) | by hand at the gate; `npm run verify` on `Scene_2` (its findings pinned) | exit 0 / 1 / 2 | called by no build; at load, its cheap subset (§7.3) |
| B2 exposed per stage; B1i (D7) | the same | the same | a map — information, no pass rule | — (it feeds B5 and the stage's surface, `PROXY_AND_COLLISION_RULES.md` §3bis) |
| the proxy rules R7, R3, R4, R2 (S6 packet 1) | the same | the same | in the same verdict | — |
| S6 packet 2 — R1 coverage, R1b caps, R2 closed (`src/core/proxy_cover.ts`) | the same | the same (`Scene_2`'s quick parts in the vector; ≈ 58 s in all) | in the same verdict | — |
| S6 packet 3 — C-R2 the collision pieces both ways, the resting candidates (`src/core/collision_cover.ts`) | the same | the same (`Scene_2`'s E01, E03, E07, E17 in the vector; ≈ 26 s in all) | in the same verdict | — |
| B3 the landing per stage (the game's L2 on the `.glb`); B5 the coverage list | `scripts/surface/check_where_each_part_lands.ts` (S7, 2026-11-24) | the one command | information (exit 0 read; his Q3) | — (a failure once the playability brief names the faces a later part needs) |
| B6 the thresholds | R4's angles (packet 1); the piece's size and the share's margins — `check_where_each_part_lands.ts` (S9, 2026-11-24) | the one command | information (margins PROPOSED) | — |
| the Blender build's own checks (`../../30_OBJECTS_3D/spec/PART_AUTHORING.md` §4.2: the seats, the way in, collision simplicity, the proxy sanity …) | `Assets/Blender/scripts/build_<scene>.py` | every build run, inside Blender | PRINTED — a failure does not stop the run | an exit code ≠ 0 on a FAIL |
| ⭐ THE ONE COMMAND — the export gate (§11.2 item 1) | `scripts/surface/check_scene.ts` | by hand; ⭐ `build_engine.py` calls it after its export since 2026-12-01 (§11.2 item 2, on the scene's slice) | exit 0 / 1 / 2, the worst of its checks | the build script calling it |
| the plan's rules on the level data (W5); the headless proof (W6) | vectors; the probes | `npm run verify`; the probes by hand | vectors red / green | the probes run by the loop |

### 11.2 The part-drawing loop — what it lacks (the first to build)

1. ✅ **ONE command per scene** running every check of the export gate: one verdict, one exit code — §9.3 (✅ decided 2026-11-24; each check its own file behind
   it, named after its question). **BUILT 2026-11-23 night**: `scripts/surface/check_scene.ts` (its `CHECKS` list: the reach, the parts; a new check
   joins it).
2. **The build script calls it after its export, and stops on a FAIL** — today `build_engine.py` calls no game-side check and stops on none of its
   own (its only stop: `--rev` before the export). ⭐ **Its helper BUILT 2026-11-23 night**: `Assets/Blender/scripts/scene_gate.py` — `run_gate(glb)`
   runs the one command and returns its verdict (plain Python: Blender's or any; tested alone — a missing file 2, `Scene_2` 1). ⏳ The call in a
   build script itself: `import scene_gate; code = scene_gate.run_gate(glb); sys.exit(code) if code else None` after the export — not added to
   `build_engine.py` (not run in Blender here; the next scene's build script carries it). ⭐ **ADDED 2026-12-01 night** (`GM13` G2 —
   [`SCENE_2_REWORK.md`](../../30_OBJECTS_3D/spec/SCENE_2_REWORK.md) §4.2 D-G8): `build_engine.py` step 10 runs `scene_gate.run_gate(GLB, parts)` on
   the scene's SLICE (`src/content/scene2_parts.json`; `check_scene.ts --parts`) and exits on anything but 0.
3. **A GENERATOR that applies the rules**: the proxy and collision rules are WRITTEN (`PROXY_AND_COLLISION_RULES.md`; §10.2's status), none
   APPLIED — no script draws a proxy or a collision piece by them yet.
4. ✅ **The Blender side reads the game's constants from the game's files** (`units.ts`, never retyped — B6's rule), so the two sides cannot disagree.
   **BUILT 2026-11-23 night**: `src/core/rules_constants.ts` (every check's number, its unit, rule and home) → `Assets/Blender/scripts/rules_constants.json`
   (`scripts/surface/export_rules_constants.ts`); `tests/rules_constants.test.ts` fails while the file is stale (shown red on a stale ρ).
5. **The painting** (§7.2: each check's result coloured on the faces in the review `.blend`) — for the owner's review, not for the loop's verdict.

### 11.3 The other loops — OWED, each its own work (his words: *"we will need to work on other loops to automatize the other checks as well"*)

* **The scene's construction** (W1 → W5): the plan → the level data → the reach (C1) and the plan's rules on the data (§2.3) → stop on a FAIL.
* ⭐ (2026-12-01, `GM14`, QUEUED) **The level DERIVED from an assembled model**: the object modelled whole, its joints tagged; a script finds the
  seat pairs and an order by disassembly (§8's geometry, searched), applies the rules (§10), scatters the parts, writes the scene file, runs the
  one command → [`GM14.md`](../../00_CORE/queue_notes/GM14.md). To be done during the game pipeline build; ⚠ how it reads §0 is his word.
* **The landing** (B3, B5, B4's second half): the game's L2 run on the provisional `.glb` per stage and per held piece (one implementation —
  `../../40_RENDER_SCENE/spec/ORBIT_SURFACE.md` §7bis.3) → `<scene>_landing.json` → painted; failed where a face a later step needs is not landable.
* **The headless proof** (W6): the probes walking every step, run by the loop rather than by hand.
* **Every new check** (S6's packets, each row of the ledger — `../../40_RENDER_SCENE/spec/ORBIT_SURFACE_BUILD.md` §8) joins §11.2's ONE command
  when it is built — never a script run apart.
* ⛔ **The device look stays a hand step** (W7, `CLAUDE.md` rule 5): no loop closes a scene.

Their order: his word, when the first is built.

