# THE TILTED-POLE ORBIT — its rules, its obstacles, one design for any geometry, the audit (2026-11-16)

> **STATUS** · ⭐ **DECIDED and BUILT (2026-11-18).** Decided by the owner 2026-11-16 (D-T1 – D-T7, §5; the evening's decisions, §17) and built: C0, C2 – C5, C2W, live (main `bc8dc9e`); reverted: package A (§18), R1 (§19, dropped); open: W8 / D-T5, RINGS, the ridge from a tip (recorded, nothing to build); later: `LEVEL_FACE_ENTRY.md`, `DY_HOLD_REVERSAL.md`. The owner (2026-11-16): *"do the same as what we have done so far, i.e.:
> formulate properly the rules of what this tilted pole orbit is trying to achieve … identify what geometry and topology obstacles need to be overcome,
> where they can be overcome and where they cannot and require a fallback (the "polar zone" equivalent, made more systematic than our empirical design) …
> design a systematic way to achieve the rules on any geometry, based on what Blender or others have solved … audit the scripts and code we have built
> and identify weaknesses"*. **OWNS** · step C of the charts' rebuild ([`ORBIT_CHARTS.md`](ORBIT_CHARTS.md) §10.1) · **READ IF** · you touch the tilt, the
> square camera, a zone's camera or any trigger of a camera turn · **THE OWNER'S DECISIONS** · §5 — decided; those of 2026-11-16 (evening) · §17.

## 0. In one page

* **What it is for** (§1): close in, EVERY face is orbited the way a side face is — the camera square to it, the green and the red straight, level and
  upright on the glass, the gizmo going the finger's way — including the faces where an upright camera cannot do it by itself: the faces holding the poles.
* **The obstacle** (§2): a camera that stays upright has no heading where it looks along the vertical. On a closed shape that cannot be removed, only
  MOVED. The polar orbit leaves it in the middle of the top and the bottom (rings and spokes there); the tilted pole moves it to the face's CORNERS and
  pays for it by a camera turn at some of its EDGES.
* **The design** (§3), one rule: **carry the heading across a face where upright means nothing (a FREE face), anchor it to gravity on every other face
  (a BOUND face), and pay the difference as ONE camera turn at the edge where the two meet.** Entering a free face costs nothing; leaving it costs 0°
  (the way back), a quarter (a side), a half (the far edge, with the dy hold). Nothing ever happens in the middle of a face.
* **What others do** (§3.5): it is the published rule of Autodesk's ViewCube — *"we use the local up model when moving to the top or bottom faces, and the
  global up model in all other cases"* — and, as geometry, a frame field whose singular points sit on corners (the theory behind Blender's quad remesher).
* **The audit** (§4): today the one obstacle has THREE families of code — the tilt on gravity's caps close in, the spit's side under / over a body, the
  polar limit far out — each with its own trigger, turn and hold. ⭐ **The owner's comment on `Scene_0bis`'s bottom face is the second family failing**:
  measured, it is not noise (§4.1).
* **Decided** (§5): seven decisions. The two that shape the build: the layout kept until an EDGE (never dropped by distance), and the spit's
  level faces on the same rule (no turn in the middle of the bottom face).

## 1. THE RULES — what the tilted-pole orbit is trying to achieve

Collected from the owner's words as the documents record them (`POLAR_ORBIT_CLEANUP.md` §9, `TILTED_ORBIT_REBUILD_SCOPE.md` §4 and §7,
`ORBIT_ANY_SHAPE.md` §8, `POLAR_ZONES.md`, [`ORBIT_CHARTS.md`](ORBIT_CHARTS.md) §10 – §12). Each is the rule as I read it; the quote beside it is the owner's.

| # | rule | the owner |
|---|---|---|
| **T1** | **Every face like a side face.** Close in, on the face under the gizmo: the green and the red straight, square to each other, level and upright on the glass; dx along the green, dy along the red, the gizmo going the finger's way | *"the orbit tilts so the face currently holding the gizmo becomes the one with the red and green sections which are perpendicular"* (2026-11-09) · *"sections always plane and horizontal/vertical … same direction of gizmo and delta position input"* (2026-11-03) |
| **T2** | **The camera square to that face** close in — no calm there | *"on orthogonal red-green sections, we already have a mechanism to cross the edges and the calm is not required"* → the square camera *"the way forward"* (2026-11-10) |
| **T3** | **The gizmo stays.** A change of layout never moves the gizmo; the sections are recomputed from where it is; a relocation only where the new lines put it elsewhere, eased | *"at the moment the camera tilts the gizmo stays where it is but the red and green sections are recomputed"* (11-09) · *"make the jump smooth (same as the camera tilt)"* (11-10) |
| **T4** | **The edge is the only trigger.** A camera turn that changes the layout happens as the gizmo crosses an edge — never in the middle of a face | *"the camera roll is performed when the gizmo reaches the limit edge at the end of the face, not in the middle of the face travel"* (11-04) · *"simply keep the edge, and not use any stretch"* (11-10) |
| **T5** | **One turn, and it completes.** ~~One speed~~ **ONE RULE for every tilt** (2026-11-17: the turn's duration a function of its angle — the one speed between a least and a longest duration, [`LEVEL_FACE_ENTRY.md`](LEVEL_FACE_ENTRY.md) §5, §9; built LF2 `e7ff2ed`, then ⛔ REVERTED `cb89bdd`: far out it changed the camera's path, §11.2 — the owner decides), irreversible, the gizmo held while it runs | *"once the tilt starts, it cannot be rolled back … and shall complete"* · *"one speed for every tilt"* (11-10) → *"You can relax "one speed for every tilt" to "one rule for every tilt""* (11-17) |
| **T6** | **Upright where upright means something.** On every face that is not level the world's vertical is up on the glass; never upside down | *"the camera roll shall keep the scene upside up if the face is not purely horizontal"* (11-04) · R4 KEPT (11-13) |
| **T7** | **No surprise at an entry.** Entering a face needs no turn when a layout continuing the view exists; the turn is paid at the exit that needs one | *"If the gizmo crosses the edge … towards a face which would result in the scene upside down or slanted, the camera tilts when the gizmo crosses the edge so that the verticality on the next face is restored"* (11-09) |
| **T8** | **Once per face, close in.** A layout taken on a face is kept until the gizmo leaves that face — or the piece backs out past the close-in distance (D-T1) | *"my new rule allows to convert a polar red-green face to a perpendicular red-green face once, until the gizmo crossing edges requires the polar orbit to realign its poles"* (11-09) · *"the tilted pole orbit is reserved for close in … The close in square is for fine placement of the piece, not for scene view"* (11-16) |
| **T9** | **The half turn's price.** After a half turn the dy that crossed is held until the finger reverses; the hold ends with the gesture | *"the dy upwards is blocked until a certain band is reached in the face beyond but dx and dy downwards are allowed"* (11-12) · *"there are times I cannot reverse"* (11-14) ⭐ (2026-11-18, DH `1562bd1`) the sign held is the dy pushing now, the release 8 mm of finger back → `DY_HOLD_REVERSAL.md` §5 – §6. |
| **T10** | **The approach is not disturbed — on the way in nor on the way out.** Made during the approach, the layout changes the sections at once and the camera waits, then blends by the finger's first millimetres; backing out, the camera's way back to the orbit is blended too (§8) | *"the red-green sections automatically switches to orthogonal … but the camera view waits through the approach"* (11-11) · *"Find a way to blend properly the camera movement on the way out"* (11-16) |
| **T11** | **No noise into the camera.** Every trigger of a camera turn has a band | *"hysteresis where needed … so that input noise does not transfer to camera movement"* (11-15) · the middle of `Scene_0bis`'s bottom face (11-16) |
| **T12** | **Any geometry, one way.** The same rules on every shape; where a rule cannot hold, a stated fallback — never a case-by-case patch | *"analyze the deep root cause, don't patch with fix which may conflict with other rules"* (11-15) |

The charts' rules stand above these and in their order ([`ORBIT_CHARTS.md`](ORBIT_CHARTS.md) §1): Landing, Continuity and Upright never yield; then Finger;
then Sections; a camera turn at a crossing and a short hold are the price of straight sections. T1 – T12 say WHERE that price is paid.

⚠ **Three places where the owner's own rules pull against each other** — to settle in §5, not to patch:

1. **T8 against the distance switch.** *"if the piece crosses the hysteresis threshold, the tilt automatically triggers on or off"* (11-10) drops the
   layout in the MIDDLE of a face when the piece backs out past 0.65 m — a camera turn with no edge (T4), up to a half turn. ✅ **Settled by the
   owner (D-T1, 2026-11-16): the distance switch STAYS** — the tilted pole is for close in only; what must change is HOW the camera goes back (§8).
2. **T9 across gestures.** The hold ends with the gesture, so a new gesture pushing the same way crosses the far edge again — the loop the hold was
   made to stop, once per gesture (`RND5.md`, decision 4).
3. **Far out.** With the press gone the tilt is close in only: far out a face holding a pole is polar and its middle is the orbit's limit (D-C6) — except
   in a spit zone, where the orbit runs on under the body and a turn must happen somewhere (§2 O10).

## 2. THE OBSTACLES — geometry and topology

### 2.1 The one obstacle, and why it cannot be removed

Give every point of the shape's surface the direction "up on the glass" of the camera looking square at it. With an upright camera that direction is
the uphill one — and it does not exist where the surface is level: there every heading is equally upright. On a closed shape such a field of directions
MUST have such points, and their strengths add up to exactly two full turns' worth (the "hairy ball" theorem; counted on a mesh it is the 720° of
[`ORBIT_CHARTS.md`](ORBIT_CHARTS.md) §1 — a cube's eight corners, 90° each). No design removes them. A design chooses where they sit:

| where the turn is put | what the player sees | who does it |
|---|---|---|
| **a point in the middle of a face** | rings and spokes round it; a dx there spins the picture; the place is a limit | the polar orbit on a top face (gravity's chart, D-C6) |
| **a line across a face** | the picture flips as the gizmo crosses a line nothing marks | the spit's "side" today (`Scene_0bis`'s bottom face — §4.1) |
| **the face's corners, paid on its edges** | every face straight and square; a camera turn at some edge crossings | the tilted pole on the cube's top |
| **nowhere fixed — it follows the path** | no pole, but the picture drifts off upright with every loop | a trackball; the facet frames of 2026-11-05 (*"full of bugs"*: 12 of 13 upside down) |

The third row is the only one that satisfies T1 and T4 together, and it is available **only on a face where the upright rule does not bind** — a face
the camera looks at along the vertical. Hence the two kinds of face this study rests on:

* **BOUND** — the face is not level: the upright camera has one heading on it, and gravity's layout (the green level, the red up the slope) is already
  straight and square there. Nothing to tilt. A roof's two faces, a pyramid's, every side face.
* **FREE** — the face is level: square to it the camera looks along the vertical, every heading is upright. A layout must be CHOSEN — that choice is the
  tilted pole.

### 2.2 The obstacles one by one — overcome, or a fallback

| # | obstacle | can it be overcome? | how, or the fallback |
|---|---|---|---|
| **O1** | **The layout on a free face depends on the way in** (carry a cross round a corner: it comes back turned by the corner's angle) — four layouts on a rectangle | not removable; it IS the obstacle of §2.1 in small | accepted as the design's ONE piece of memory: the heading carried on the current free face (§3.2) |
| **O2** | **Leaving a free face costs a turn that depends on the edge**: none back over the edge it came in by, a quarter by a side, a half by the far edge | not removable (the turns round each corner add up to its angle) | paid at that edge as ONE timed turn, the gizmo held (T4, T5); computed, never tabulated (§3.3) |
| **O3** | **The half turn** — upright, never blocked and "dy keeps its way" cannot all hold where height ends | no | the turn and the dy hold (T9) — the cube's far edge, a ridge, a spit's far edge: ONE event |
| **O4** | **An entry with no edge** — the piece brought close in while the gizmo already stands on a free face; a pick-up; a seat | no edge to read the layout from | the layout nearest the heading shown; the sections at once, the camera waiting then blended by the finger (T10) |
| **O5** | **A corner** — two entry edges within the band of each other | yes | ONE banded reading of the face under the gizmo decides which edge was crossed (step 2.4d); the layout is decided at an entry only, never again on the face |
| **O6** | **A free face that is not a rectangle** (a triangle, a heptagon's end, a disc) — no layout is square to all its edges | partly | the layout square to the ENTRY edge: the sections still straight, square and upright; the other edges lie slanted on the glass and their exits turn by their own angle (51°, 103°, 154° on a heptagon) — or polar, as D-C2 has it today |
| **O7** | **A level face that is nearly a point** — a fan of small faces round an apex, the tip of a cone, a dome | no: the turns per millimetre grow without bound toward the apex | **the polar zone** — rings and lines into the pole about the fan's own axis (the owner: *"if the faces contour is small and many faces converge to a singularity, polar orbit shall be the only way"*); under the charts: the FAN kind, then RINGS |
| **O8** | **A slanted face holding the pole** (a roof) | nothing to overcome: it is BOUND, gravity's layout is straight on it | no tilt (D-C4); its top edge is O3's event. ⚠ Entered from a gable end it is BENT (the red not square to that edge) — the price of T6 on a slanted face |
| **O9** | **A free face too small** for a layout to mean anything — narrower than the band, or than the hold's depth | no | below a size (the contour's own rule: a face under a quarter of its polygon is not a face, D5) it is part of its neighbours — no change of layout on it |
| **O10** | **The vertical view in another frame** — a zone whose axis is not gravity's. Held by the WORLD's vertical (a spit), the body's level faces are free faces exactly as a cube's top is; and there the orbit does NOT stop at them, it runs on under the body | yes — it is the same obstacle | the same rule (§3.4). ⛔ Today: a different mechanism, which puts the turn on a line across the face (§4.1) |
| **O11** | **A concave edge** — a level floor meeting a wall that rises from it (a channel, a step) | yes, and it is cheap: the wall faces the camera, its upright view needs NO turn | falls out of §3.3's computation (the far edge of a floor against a rising wall: 0°; against a falling one: 180°) — ⛔ today the special case of the "mouth", path-dependent |
| **O12** | **Close in against far out** — the square camera and the layouts exist within 0.6 m only (the owner, D-T1: for fine placement, not for the scene's view) | a choice, made | backing out past 0.65 m the polar orbit is back; the camera's way there is blended, never a timed turn under a moving approach (§8) |
| **O13** | **Occlusion, collision** — square over a floor between walls the camera or the piece may not fit | no | as today: the piece stops where it touches (*"it is normal the orbit gets blocked if the piece collides"*, 2026-11-09) |

## 3. THE DESIGN — the carried heading

### 3.1 The rule

> **Carry the heading across a FREE face. Anchor it to gravity on every BOUND face. Where the two meet — an edge — pay the difference as ONE camera
> turn.**

It is the owner's rule of 2026-11-09 with its three blanks filled: WHICH faces (the free ones, in whatever frame holds the camera — not "the top and
the bottom"), WHICH layout (the one that continues the view the gizmo came in with), and WHAT each exit costs (computed from the edge, for any polygon).

### 3.2 The model

* **The holding "up"** of the frame the orbit is in: the world's vertical for gravity's chart and for a zone held by the world (a spit); the zone's
  axis for a zone held by its axis (an upright zone) — [`ORBIT_CHARTS.md`](ORBIT_CHARTS.md) §2.5, unchanged.
* **A face is FREE** when its normal is that "up" (within the cap's tolerance, 1° today); else it is BOUND. Computed with the atlas at each seat, per
  frame — the list replaces "the cap of gravity's chart" as the place where a layout is chosen.
* **A BOUND face's layout** is its chart's, as built (the charts' CELL, FAN, BENT kinds).
* **A FREE face's layouts**: for each of its edges, the frame in which that edge is level and the face is a CELL — on a rectangle four (two crosses,
  each two ways up), on any polygon one per edge. Computed for every cap since step 1.2 (`assignCharts().layouts`).
* **The memory** — one item: on a free face, the HEADING `h` it was entered with (the layout in force). No other state: the gizmo stays a function of
  the chart's two angles in that layout's frame, as on any face.

### 3.3 The transitions — every one "the one transition" of step 2.4 (the frame at once, the gizmo kept, every angle set, one camera turn)

| the crossing | the layout taken | the camera's turn |
|---|---|---|
| a bound face → a FREE face, over an edge | the layout of THAT edge whose heading is the bound face's own "up" UNFOLDED across the edge (over a side's top edge onto a top face: away from that side; down onto a bottom face: back toward the face just left) | none on the glass (the square camera pitches over the edge, as at any edge) |
| a FREE face → a bound face, over an edge | the bound face's own | the angle between the heading carried and that face's "up" unfolded across the edge: **0°** back over the edge the gizmo came in by, **90°** at a side, **180°** at the far edge — any angle on another polygon. ⭐ A wall RISING from a level floor (a concave edge) unfolds the other way: the far wall costs 0° |
| the turn is over 90° and the finger's dy was pushing the gizmo out over that edge (§10) | — | **the dy hold** on that dy (it would bring the gizmo straight back): the finger must reverse. ⛔ Today the hold is set from 120°, on the finger's last dy sign whatever it was (§4 W6) |
| an entry with no edge (O4) | the layout nearest the heading shown | at most half the angle between two layouts (45° on a rectangle); the camera waits, then blends by the finger (T10) |
| bound → bound | each its own | the square camera's turn about the edge — as built |

One banded reading of the face under the gizmo feeds every row (step 2.4d: built beside this study).

### 3.4 The same rule in a zone — what replaces the spit's "side"

In `Scene_0bis` the whole body is a spit zone: its axis level, the camera held by the world. Its bottom face is level — a FREE face with four edges:

* **entered from a neighbouring rectangle** (a dy round the axis): the layout with the axis ACROSS the glass. The gizmo crosses the face; at the
  opposite long edge — the far edge — the half turn and the hold. ⛔ Today the half turn is at the face's MIDDLE.
* **entered from a tip's triangle** (along the axis): the layout with the axis UP the glass — the picture keeps the way it had on the triangle. A dx
  to a long edge is a side exit: a quarter turn there. ⛔ Today the picture turns a quarter while the gizmo is still on its way in, to the left or the
  right by which half of the face the gizmo is on, and the finger's two axes are swapped under it (§4.1).

The ridge at the top is O3's event at an edge, as built. ⚠ **Far out** the camera is not square to the face (it looks at the centre, eased by the
calm), so carrying the heading to the far edge shows the last part of the face with the world's vertical pointing DOWN on the glass (by the sine of the
view's angle off the vertical — 0.43 on the heptagon). Two variants, to prototype (§6) and to judge by eye:

* **N1** — on a free face the camera is square to it at every distance (the calm whole on its normal): every turn at an edge, never off upright; the
  orbit over that face becomes a pan.
* **N2** — the calm as built, the heading carried: softer, off upright in the edge zone before a far edge.

### 3.5 What others have solved, and what is taken from them

| who | what they do at the vertical view | taken |
|---|---|---|
| **Autodesk ViewCube** (Khan, Mordatch, Fitzmaurice, Matejka, Kurtenbach, I3D 2008 — read 2026-11-16) | *"To minimize extra rotations when moving from one viewpoint to another, we use the local up model when moving to the top or bottom faces, and the global up model [Khan et al. 2005] in all other cases."* On a face view, arrows roll the view a quarter turn | exactly §3.1: carry on the free faces, gravity elsewhere; a rectangle's four layouts |
| **HoverCam** (Khan, Komalo, Stam, Fitzmaurice, Kurtenbach, I3D 2005) | a camera that follows the surface close in and turns at its edges; the "global" and "local" up models the ViewCube paper cites | the vocabulary. ⛔ Its closest-point surface following is NOT used: the gizmo is the face map's function of two angles (and see the patents below) |
| **Blender** — the numpad's Top view | ONE fixed layout for the top, whatever the view before: the turn is paid on the way IN (up to a half turn) | the alternative to carrying — refused here by T7 (no surprise at an entry), kept as the fallback if the patents below bar the first row |
| **Blender / three.js turntable** | the pole is a limit (three.js clamps the polar angle) or is passed upside down | D-C6 far out |
| **Trackball / arcball** (Shoemake 1992) | no pole; the roll drifts with the path | refused (T6) — it is §2.1's fourth row |
| **Frame fields for quad meshes** (Bommes, Zimmer, Kobbelt 2009; Instant Meshes 2015; QuadriFlow 2018 — Blender's quad remesher) | a cross on every face, smooth across edges but for a turn by a multiple of 90° on chosen edges; the singular points on corners; their strengths sum to the shape's count | the proof that §2.1's third row exists on any polyhedron, and its bookkeeping: the turn of each edge is DATA computed with the atlas. No algorithm is needed — the shapes have tens of faces |
| **Parallel transport** (the owner's own D1, 2026-11-04: *"the angle between the normals … projected in the plane orthogonal to the edge"*) | carry the frame over every edge by unfolding | carried ONLY across free faces. Carried everywhere it drifts off upright with the path — that is why Step 6 failed (2026-11-05) |

⚠ **Patents — the owner's to judge** (the standing rule: patent-free methods only). Autodesk holds US 7,782,319 (the ViewCube widget) and US 8,044,953
(HoverCam: surface following with a blending layer near the surface). This design uses neither a cube widget nor closest-point surface following, and
"keep the view's up when moving to a top view" is an old practice of every CAD viewer — but I am not able to say what those claims cover. If in doubt:
the Blender row (a fixed layout per free face, the turn on the way in) is free of the question, at the cost of T7.

✅ **The owner's reading of US 7,782,319 B2 (2026-11-16, D-T7)**: *"Scope of Protection: The independent claims of US7782319B2 are drafted broadly around displaying a 3D representation of a scene's coordinate system (such as a cube with faces, edges, and corners), manipulating that representation to select a viewpoint, and reorienting the 3D scene accordingly. If a widget already infringes the broader claims of US7782319B2 (by using a clickable/draggable 3D cube controller), using this local-up/global-up transition falls within that infringing system. Conversely, if a navigation tool avoids the claimed 3D cube widget structure altogether (e.g., using a simple 2D axis tripod or standard viewport hotkeys), using a local-up/global-up camera interpolation rule on its own is standard 3D graphics math disclosed in the specification rather than a standalone claimed monopoly."* → **the carried heading stands** (the game has no such widget: the
gizmo is a mark on the assembly's own surface, the view is never chosen by touching a picture of the coordinate system). ⛔ **The condition that goes
with it: the game never shows a clickable or draggable 3D orientation widget** — a cube, or any representation of the scene's coordinate system used
to pick a view. ⚠ This reading is about US 7,782,319 alone; US 8,044,953 (HoverCam: a camera that changes from free motion to surface following as
a surface is approached, blended in a layer near it) is not covered by it — the design uses no closest-point surface following, but the close-in
square camera (live since 2026-11-10) is the nearest thing the game has to that description: the owner's to judge if he wishes.

### 3.6 The two ways of choosing a free face's layout, compared (for D-T7 — drawn in the artifact page)

On the cube's top face, its four edges named after the side faces they border:

| | **Autodesk's ViewCube — keep the way up you arrive with** (the carried heading, §3.1) | **Blender's Top view — always the same way up** (a fixed layout) |
|---|---|---|
| what the glass shows | the edge the gizmo came over is at the BOTTOM of the glass: up the front, the front edge is down; up the right side, the right edge is down | the same side at the bottom whatever the way in (say the front) |
| on arrival | never a turn | none from the home side; a quarter turn from either neighbour side; a half turn (and the hold) from the opposite side |
| on leaving | 0° back over the edge it came in by, 90° by a side, 180° and the hold by the far edge | 0° over the home edge, 90° over its neighbours, 180° and the hold over the opposite one — whatever the way in |

| the trip | Autodesk's way | Blender's way |
|---|---|---|
| up the front, across the top, down the back | no turn in · a half turn out, then the hold | the same |
| up the right, back down the right | no turn at all | a quarter turn in · a quarter turn out |
| up the right, across the top, down the left | no turn in · a half turn out, then the hold | a quarter turn in · a quarter turn out |
| up the back, back down the back | no turn at all | a half turn in, then the hold · a half turn out, then the hold |

* **The same in both**: every turn happens at an edge, never in the middle of a face; both remove the turn in the middle of `Scene_0bis`'s bottom face.
* **The difference**: the first never turns the picture on arrival, and going onto a face and back off the same way costs nothing; the second always
  shows a face the same way round (predictable), but arriving from three sides out of four turns the picture. On `Scene_0bis`'s bottom face the
  second would turn the picture a quarter at the rim edge when coming in from a tip.
* **What the game does today**: the tilted pole on the cube's top, close in, already behaves the first way (built 2026-11-10: the layout follows the
  side the gizmo came up, the exits cost 0°, 90° or 180°).
* ✅ **Chosen** (D-T7, the owner, 2026-11-16): the first way, on his reading of the patent's claims — above.

## 4. THE AUDIT — the code and the scripts against §2 and §3

### 4.1 Measured first: the owner's comment on `Scene_0bis`'s bottom face is structural, not noise

The owner (2026-11-16): *"in scene 0bis, when coming from a triangle to the bottom face around the middle of the bottom face, noise can send the gizmo
on one half or the other half of the bottom face and the camera keeps tilting"*. Reproduced headless (the session's `mid_check.mjs`; far out; ONE drag,
a perfectly straight finger, no wobble; the gizmo started on the triangle under the +x tip):

| run | started | what happened |
|---|---|---|
| both switches on | 2.6 mm off the middle | the gizmo veered ACROSS the middle (−5 → +62 → +79 mm), the side changed, the half turn ran (the picture turned ~240° on the glass, 334° of view in all), then the dy hold blocked the rest of the drag — 308 frames of finger moving nothing |
| both switches on | 31 mm off, the other half | the same, mirrored (+31 → −94 mm; 222° in all; blocked 310 frames) |
| switches off (the game before the charts) | 42 mm off | the same (+42 → −73 mm; 330°; blocked 309 frames) |

**The cause, read on the frames**: coming in from the tip the body's axis lies UP the glass and the finger's dy runs along it. As the view passes 60°
of pitch (`SPIT_CROSSING_PITCH_RAD`) two things switch on together: `zoneFinger` swaps the finger's axes (`fingerSwapped` — written for the axis ACROSS
the glass: the dy now goes ROUND the axis, sideways) with a sign read off an angle that is then near zero, and `spitCameraHeading` starts turning the
picture a quarter toward the side the gizmo is on. The gizmo is pushed across the middle, the side flips (`spitSide`), and that is a crossing: the half
turn and the hold. ⭐ The side's own band (2° of the camera's direction ≈ 8 mm on that face) is already wider than the band of the quads — **a band is
not what is missing**: the heading rule itself changes in the middle of a face (T4), and the finger's mapping with it (T1).

**In plain words** (the owner asked, 2026-11-16: *"Explain your answer in layman's terms. What is the root cause? Which of our rules specifies that
behavior? Which other geometries are subject to the same?"*). Under the body the camera looks straight up at a flat face: there "upright" means
nothing, the picture could be held any way round. The game picks by which side of the body's centre line the camera is on; cross that line and it
spins the picture half a turn, then holds the finger's direction until it reverses. On `Scene_0bis` that line runs down the middle of the bottom
face, where nothing marks it. Coming in from a tip is worse: the picture arrives with the body's length UP the glass, the game wants it ACROSS,
starts turning the picture a quarter, and at the same moment switches what the finger's two directions mean as if the picture had already turned —
for a few frames "up" pushes the gizmo sideways, over the line. **The root cause in one sentence**: the place where the camera must turn round was
put on an invisible line through the middle of a flat face instead of at an edge, and the picture's orientation and the finger's mapping are both
switched by the camera's ANGLE (60°) instead of by an edge crossing.

**No rule of the owner's asks for a turn in the middle of that face** — it comes from how three of his rules were built together (the builder's
choices):

| the owner's rule | as built | the problem |
|---|---|---|
| in a spit the camera is never upside down (R4 KEPT, D-Z3, 2026-11-13) | the orbit runs all the way round the body, so the camera must flip each time it passes under or over it; the flip was put where the camera is exactly under / over the axis | on top that is the ridge — an edge; underneath it is the middle of a flat face |
| *"replicate the behavior of scene 0 when crossing the zenith edge"* (2026-11-13) | the half turn, the gizmo held, then the dy hold | right at the ridge; applied the same way at the bottom, where there is no edge |
| dx and dy swap in a spit (2026-11-13) | a hard switch above 60° of pitch, written for the body's axis lying ACROSS the glass | wrong when the gizmo arrives from a tip, the axis UP the glass |

It also breaks the owner's older rule (Q6, 2026-11-04): the roll at the limit edge, *"not in the middle of the face travel"*.

**Which other shapes**: spit zones only — a long body lying on its side whose ends taper to tips — and in them any level face straight under or
over the axis: a flat bottom or a flat top (the heptagon's bottom; a square or hexagonal bar with pointed ends has both; any even-sided faceted
shaft). A ridge there is an edge: the half turn is in the right place; ⚠ arriving along it from a tip probably veers the same way (not measured).
`Scene_1` and `Scene_0` are not spit zones: their top and bottom faces are the polar orbit's (the middle a point where the orbit stops) or the
tilt's close in. Later scenes with shafts, pins or cones lying on their side get it if the zones class them as spits.

### 4.2 Weaknesses — where the code does not address the obstacle, or patches it

| # | what | where | against |
|---|---|---|---|
| **W1** | **Three families for one obstacle**: the tilt (gravity's caps, close in), the spit's side / bias / swap / crossing (a zone held by the world), the polar limit with its three pitch blends (`poleWeight` 60 – 85°, `cameraHeading` 50 – 60°, the held zenith heading). Each has its own trigger, turn and hold; the half turn is written three times (`tiltOff` + `edgeHoldAt`, `poleCross`, `spitStep` + `crossingHold`) | `assembly_wiring.ts`, `polar_zone.ts`, `orbit_calm.ts` | T12 |
| **W2** | **The tilt refuses every zone** (`tiltOn`: `if (st.asmZone !== null) return`) and reads the WORLD map's cap: a zone's free faces have no layouts in the wiring (an upright zone's cap — *its layouts are computed; the wiring cannot use them*) | `tiltOn` | O10 |
| **W3** | **The spit's turn sits on a line across a free face**, with a 2° band, a 60° → 75° blend of the heading and a hard swap of the finger's axes at 60° whose sign is undefined when the axis lies up the glass | `spitSide`, `spitCameraHeading`, `zoneFinger`, `fingerSwapped` | T1, T4 — §4.1 |
| **W4** | **The way out by distance is a TIMED turn** (`tl.off` → `tiltOff`: one turn at 360°/s, the gizmo held) in the middle of a face, up to a half turn, while the approach is still going — the way IN waits and blends (T10), the way out does not | `assemblyFrame`, `tiltOff` | T10 — §8 |
| **W5** | **The layout is "the one nearest the heading shown"** (`capTiltHeading(…, yaw)`), not "the entry edge's". Equal on a box (each side face owns ±45° of yaw); nothing checks that they stay equal on another polygon, nor at a corner | `tiltOn` | O1, O5 |
| **W6** | **The hold is set from 120°** (`edgeHoldAt`: the exit face's level normal under −0.5 along the heading): an exit that turns the view between 90° and 120° (a heptagon's end face: 103°) leaves the dy free to bring the gizmo back over the edge it just crossed | `orbit_tilt.ts` | O2, T9 |
| **W7** | **A tilted frame's map is built in the WORLD box's turned corners** (`tiltBox`): for a layout off the world's axes the box is looser than the shape and the map's share test drops its faces (found at step 1.1: the map all virtual at 45°). Today's tilt cannot serve a layout that is not along x or z | `faceMapOf` | O6 |
| **W8** | **Close in on a cap that takes no tilt** (a level face that is not a rectangle, D-C2) the square camera has NO target (`squareFrame`: *"none over a cap … the automatic tilt comes next"* — it no longer always comes): the camera keeps looking square at the face it left | `squareFrame` | O6 — a loophole, no scene has it |
| **W9** | **The mouth** (a void open toward a pole): a hold that depends on the path, and a tilt made from a face the gizmo is not on (`asmMouth`, `mouthHold`) — the one place the gizmo is not a function of the place | `assemblyFrame`, `tiltOn` | O11 |
| **W10** | **Bands in five spaces** — metres of distance, millimetres on the model (5 and 10), millimetres of finger (30), degrees of camera (2), a micrometre tie — and two triggers with none until step 2.4d (measured 2026-11-16, close in on the cube, the place wobbling ±3 mm across the top edge for 4 s: the tilt made and left 21 times, the view turned 1 188°; across a vertical edge: the square camera's target 20 times, 600°) | throughout | T11 |
| **W11** | **A turn's first frame** — the tilt's entry under a fast dy turns the view 8.5° in one frame (5.7° before step 2.4c set the followers' states) | `seamRebase` | T5 — ✅ measured 2026-11-16 (C1, §12): not the rebase — two clocks in one transition (its turn and the square camera's pitch) and the direction's ease read too early; ⛔ NOT built, the options are the owner's |
| **W12** | **Fallbacks with holes** — a face no columns chart serves goes to RINGS, which is not wired (it stays on gravity's map: the leaps and stalls of a BROKEN face); a partial fan likewise (D-C5); a near-level roof entered from its gable is BENT at the entry (by T6 — to be shown to the owner on a test scene, not found by accident) | `orbit_charts.ts`, the wiring | T12 |

### 4.3 The scripts — what no run covers

* **The offline prototype never ran close in** ([`ORBIT_CHARTS.md`](ORBIT_CHARTS.md) §6: *not covered — the camera's path, the calm in motion, the square
  camera*). ✅ Since: §7 (the turns computed on the 35 shapes; the spit's bottom face modelled) — the close-in camera's PATH is still not modelled.
* **The replay** (the gate of every step) never arrives on `Scene_0bis`'s bottom face from a tip, never crosses `Scene_0`'s ridge close in, never rests
  on an edge. §4.1 and W10 were found by three probes written this session (`mid_check.mjs`, `edge_noise.mjs`, `tilt_check.mjs` — the session's scratchpad).
* **The walks** count jumps and rolls but have no rule for "a camera turn with no edge under the gizmo" (T4) nor "a finger moving, the gizmo not"
  outside the stated holds.
* **The vectors** pin the wiring by source strings in several places: they hold the code's shape, not its behaviour.

## 5. THE OWNER'S DECISIONS

| # | the question | recommended | its cost |
|---|---|---|---|
| **D-T1** ⛔ | Is a free face's layout kept until an EDGE — also when the piece backs out past the close-in distance (your rule of 2026-11-10 turns it off there)? | ~~Yes~~ — ⛔ **NO**, the owner, 2026-11-16: *"no, I would prefer to return to the orbit when the distance is crossed back (0.65m currently), so the tilted pole orbit is reserved for close in. I don't like to see the top of the scene square at far distance. The close in square is for fine placement of the piece, not for scene view. Find a way to blend properly the camera movement on the way out."* | the turn on the way out cannot be removed (the polar layout's pole is in the middle of the face): it is PACED — §8 |
| **D-T2** ✅ | Do a spit's level faces follow the same rule — no turn in the middle of `Scene_0bis`'s bottom face, the half turn at its far edge, the picture unchanged when coming in from a tip? | **Yes** — ✅ the owner, 2026-11-16: *"D-T2: agreed"* | the spit's side, bias and swap are replaced, not tuned; N1 or N2 far out (§3.4) is yours to judge on the device |
| **D-T3** ✅ | Far out on gravity's top and bottom faces: polar and a limit (D-C6, today), or the same rule far out too (a top face crossable by dy again)? | **keep D-C6** — ✅ the owner, 2026-11-16 (*"D-T2 to D-T7: agree with your recommendations"*) | far out stays as you accepted it (*"polar orbit far out: the sections are ok"*) |
| **D-T4** ✅ | The dy hold from any turn over 90° (not 120°)? | ✅ the owner, 2026-11-16: *"i have no particular opinion. Weigh the pros and the cons and build what is best"* → **decided by the builder (§10): the hold is set when the turn is over 90° AND the finger's dy was the one pushing the gizmo out over that edge — never on a dy that did not** | none on a rectangle (the far edge, crossed by its dy, as today) |
| **D-T5** ✅ | A level face that is not a rectangle: the layout square to its entry edge (a tilt), or polar at every distance (D-C2, today)? | **keep D-C2** until a scene has such a face; the design covers it — ✅ the owner, 2026-11-16; ✅ **MAINTAINED**, the owner, 2026-11-16 (evening), on W8 (§17, 4): *"Maintain D-T5. This kind of geometry probably means that the piece has a rotation symetry axis around the gravity axis so D-T5 makes sense. Just record as we may reopen if we need when we build game scenes later on."* | W8's loophole is closed either way — ⭐⭐ **REOPENED 2026-12-02 night** (the overnight run, his words *"finish everything, do not ask me questions nor decisions, if decisions to be made make those decisions and record them"*), on the first GAME scene with such a face — `Scene_2`'s plinth, its top and bottom 12-sided (its rounded corners two facets each): W8, F3, F4 on the device (*"extremely difficult, does not respond well, keeps the view tilted and the piece does not move"*). **Decided: option (a)** of `TILTED_POLE_TEST_SCENES.md` (O6's design): a polygon cap takes a layout square to each of its MAJOR edge directions (the frames square to the cap and to such an edge in which it is not BROKEN; a major direction's edges at least ¼ of the longest direction's — ⛔ every edge, first built: a layout square to the plinth's 27 mm chamfer had the corner facet beyond it as the tilted chart's END, polar — the camera square to the rounded corner, the orbit pinned, his very words), the entry edge's taken, a chamfer's entry the nearest major (`capTiltHeading`'s `along`); a rectangle's four unchanged (`orbit_charts.ts`, the prototype `chart_lib.ts`; `tests/orbit_charts_polygon_caps.test.ts`). (b) left the stall; a rotation-symmetric piece is now served by its entry edge's layout (his reason of 11-16 for D-T5 — to review at his look) |
| **D-T6** ✅ | A new gesture pushing the same way crosses a far edge again (your rule of 2026-11-14). Keep? | **keep** — ✅ the owner, 2026-11-16 | one crossing per gesture |
| **D-T7** ✅ | The patents of §3.5 | ✅ the owner, 2026-11-16: the local-up / global-up rule on its own is not what US 7,782,319 claims (§3.5) — **the carried heading stands** | ⛔ never a clickable / draggable 3D orientation widget in the game; ⚠ US 8,044,953 not covered by that reading |

## 6. THE BUILD, IF APPROVED — steps and gates (each one agent run, audited; a look on the device closes it)

| step | what | gate |
|---|---|---|
| **C0** ✅ | run 2026-11-16 (§7) — **an offline round**, as for the charts: the free faces, their layouts and every exit's turn on the 35 shapes and on test scenes (a cube, a heptagon's end, an L-shaped top, a step, a spit body); a walker crossing every edge both ways — no turn without an edge, the turns round every corner adding up; N1 against N2 drawn for the owner | the tables; the owner's look at the drawings |
| **C1** ✅ | W11: the entry's first frame measured and its cause named — before anything is built on it. ✅ Measured 2026-11-16 (§12): structural (two clocks in one transition); ⛔ NOT built — the options A – D are the owner's (§12.4) | the probe |
| **C2** 🔧 | the pure part built 2026-11-16 (`c5538db`, an Opus agent, audited: `src/input/free_face.ts` — `freeFaces`, `freeEdges`, `entryHeading`, `nearestHeading`, `exitTurnRad`, `turnHolds`; equal to §7's reference on the 35 shapes; 53 vectors, **2013**; NOT wired) — free faces and their layouts in the atlas (pure, `src/input`); the entry by the edge; the exit's turn and the hold computed (W5, W6); the frame's map in the contour's box (W7) | vectors; the three scenes replay unchanged |
| **C3** 🔧 | built 2026-11-16 (`86f2cbe` + the auditor's completion; §8.1), audited, DEPLOYED 2026-11-16 (the owner: *"Deploy"* — main `40c6325`, both switches on by default) — THE WAY OUT BLENDED (D-T1, W4, §8): the camera's turn after the threshold follows the approach finger (`tiltOutBlendMm`), smooth, never over the one speed, the gizmo free; ⛔ the owner's look owed. W8 (the square camera's target on a cap with no tilt) NOT in this step: with a test scene | the way-out run ✅, the replays ✅ (§8.1) |
| **C4** 🔧 | built 2026-11-16 (`0125445`, an Opus agent, + the auditor's `28df70c`; §9.1), audited, DEPLOYED 2026-11-16 (the owner: *"Deploy"* — main `6685f8f`) — the spit on the same rule (D-T2, W2, W3): on a spit's level face the heading carried, the finger read off the picture, nothing in the face's middle, the half turn at the far edge; N1 / N2 behind `freeFaceSquare`; ✅✅ **the owner's look, 2026-11-16: *"This is good."*** | `mid_check.mjs`, `across_check.mjs` ✅; the replays ✅ (§9.1); the owner's records of 2026-11-14 not replayed |
| **C5** 🔧 | built 2026-11-16 (§13.3; ⛔ the spit's own trigger not, §13.4) — One half-turn event (W1), its hold from any turn over 90° (D-T4, W6); ⛔ the mouth as a concave edge (W9) MOVED (2026-11-16) into the study "before step B" below | the ridge and far-edge runs |
| then | step 2.5 of the charts (the old detectors and the switch deleted) | — |
| **before step B** | **the surface definition and the singularities** (voids, channels, mouths, protrusions, small faces) — the owner, 2026-11-16: *"Also, before step B, we will need to work on the surface definition and the singularities (voids, channels, mouths, protrusions, small faces): just capture that in your to do list for the moment."* A study by the four-part method (the rules; the obstacles and the fallbacks; a systematic design from prior art; an audit of what is built), approved by the owner before any build; C5 / W9's mouth as a concave edge is part of it | the owner's approval of the study |

## 7. C0 — THE OFFLINE ROUND (run 2026-11-16: `npx vite-node scripts/probes/free_face_study.ts`, a few seconds; `VERBOSE=1` for every table)

**Part A — the free faces of the 35 shapes** (the world's hold): 41 level faces; on every one the layout of each edge is square to that edge (into
a top face, out of a bottom one), so an exit's turn is the angle between two edges' own directions — pure polygon geometry:

| the face | the exits' turns |
|---|---|
| a rectangle (33 of the 41 — the cube's, every lying prism's bottom, the frustums', the plates') | 0°, 90°, 180° |
| a triangle (4) | 0°, 120° |
| a regular pentagon (the dodecahedron's 2) · an irregular one (2) | 0°, 72°, 144° · 70 – 75°, 143 – 146° |
| an octagon (the crossed heptagons' bottom) | 0°, 45°, 90°, 135°, 180° |
| ⚠ a wedge's thin triangle (2) | 0°, **100°**, 160° — the exit W6 names: over 90° and under the 120° the hold is set from today |

**Part B — `Scene_0bis` as a spit, far out** (a model: the real `spitSide`, `spitCameraHeading`, `fingerInFrame`, `fingerSwapped`; the calm by its
rule's shape; no ease, no spring), its level bottom face by today's rules and by the carried heading:

| the path | | the picture turned with NO edge under the gizmo | samples where the gizmo goes against the finger | the world's vertical DOWN the glass (worst) | the turn |
|---|---|---|---|---|---|
| from the triangle under a tip to the body's middle, 2° off the middle (either half) | today | **89°** | **10 of 161** — all on the level face | — | none asked: the app then adds the veer of §4.1 |
| | N1 / N2 | 1° | 0 | — | none — the heading carried in |
| across the bottom face round the axis | today | **180°** (the side changes in the middle of the face) | 0 | 0.03 | the half turn in the MIDDLE |
| | N1 | 0° | 0 | 0.00 | ONE turn of 180° at the far edge, then the hold |
| | N2 | 0° | 0 | **0.44** (just before the far edge) | the same |

So D-T2's rule removes both turns that have no edge, and the finger's mapping is right at every sample; N2's cost is as estimated (the world's
vertical pointing down by 0.44 of its length in the last part of the face), N1's is the orbit over that face becoming a pan. ⭐ To judge on the
device: both behind one slider at C4.

## 8. THE WAY OUT OF CLOSE IN (D-T1) — to measure, then step C3

The owner (2026-11-16): *"no, I would prefer to return to the orbit when the distance is crossed back (0.65m currently), so the tilted pole orbit is reserved for close in. I don't like to see the top of the scene square at far distance. The close in square is for fine placement of the piece, not for scene view. Find a way to blend properly the camera movement on the way out."*

**What the way out has to turn.** On a top face the polar orbit's camera stands on the side of the gizmo's own place, its up on the glass pointing
over the pole from there; the close-in layout's up is the heading carried in. Between the two: nothing when the gizmo is on the half of the face
nearest the edge it came over, a quarter at the sides, **half a turn on the far half** — and the camera travels round to that side. The polar
layout's pole is in the middle of the face, so this cannot be removed. It can only be PACED.

**Today, measured** (2026-11-16, `Scene_1`, close in on the top, ONE approach drag out; the session's `tilt_check.mjs`, `MODE=out`):

| the gizmo | the finger | the view's turn after the threshold | meanwhile the piece backs out |
|---|---|---|---|
| on the FAR half of the top | slow (1 px a frame) | **180° in 0.52 s**, a constant 6° a frame from its first frame to its last, the gizmo held | 1.4 m |
| on the far half | faster (4 px a frame) | the same 180° in 0.52 s | 5.3 m — the zoom is over long before the turn: the turn TRAILS it |
| on the near half | slow | 20° in 0.38 s, 3.6° a frame | 1.0 m |

So the turn is a fixed half second whatever the finger does, it starts and stops abruptly, it holds the gizmo, and at any normal speed it runs on
after the zoom has finished. ⚠ The approach's DISTANCE cannot pace it: it grows by 1.4 m in half a second under the slowest finger — only the
finger's own travel can.

**The way out — as briefed (step C3; the owner's go: *"Continue next step"*, 2026-11-16)**, under `chartLayout` 1:

| | the way IN (as built) | the way OUT (C3) |
|---|---|---|
| at the threshold | the layout taken, the sections square at once | the polar orbit back, the sections polar at once; the gizmo kept — as today |
| the camera | waits while the approach goes on | **follows the approach finger's own travel**: its turn from the picture shown to the polar camera is whole after `tiltOutBlendMm` of it (a new slider, millimetres ON THE GLASS; 0: today's timed turn), with a smooth start and end |
| its speed | — | never faster than the tilts' one speed (`tiltRollDegS`, T5): a fast finger does not flip the picture in a frame — the turn then runs at that speed |
| if the finger orbits before it is whole | blends by the finger's first millimetres (`tiltBlendMm`) | the same |
| by time | never | only once the finger has LIFTED with the turn unfinished: it completes at the one speed — never left half done |
| the gizmo | free | **free** — ⛔ today held while the turn runs |
| turning back | — | the share never rewinds (no approach jitter into the camera, T11); back within the close-in distance the way in takes over, from the picture shown |

What is shown is ONE mix from the picture frozen at the threshold to the live polar camera, so the direction and the up arrive together (the square
camera's own ease runs under it).
⚠ **What to expect**: on the far half of a top face the picture still turns half round — that cannot be removed (D-T1). Under a slow, deliberate
finger it now follows the finger; at a normal speed it still takes about half a second (the one-speed rule), with a smooth start and end and the
gizmo free. The slider stretches it.

### 8.1 As built (2026-11-16: `86f2cbe`, an Opus agent; audited by Fable, one completion — the one speed on the PICTURE)

`tiltOutBlendMm` (12 mm; its slider after `tiltBlendMm`, TILTED POLE; 0: today's timed, held turn); pure, in `src/input/seam_turn.ts`: `seamOutPaced`
(the tilt left by distance — its latch off — under the charts' layout, the slider over 0), `seamOutTarget` (the larger of the two finger travels over
their spans; whole once no finger is down), `seamOutStep` (toward the target, never back, the SHARE SHOWN never faster than `tiltRollDegS` — ⛔ as
first built the step was taken on the progress under its smooth ends: 540°/s in the middle), `seamOutShare` (the smooth start and end),
`turnHoldsGizmo`. The turn's progress and its two travels live on the turn itself (`asmZoneMix.out`); the approach's outward millimetres are fed from
`approachInput`, the orbit's from the drag's step. **2058 vectors** (21 for this step). **The gates** (`Scene_1`, the gizmo on the far half of the
top, one approach drag out):

| the finger | before | C3 |
|---|---|---|
| slow (1 px a frame) | 180° in 0.52 s at a constant 6° a frame, abrupt at both ends, the gizmo held | the turn follows the finger: 180° over its 12 mm (0.77 s here), from 2.7° a frame up to **6.0°** in the middle and down to 1.4° — never over the one speed |
| faster (4 px a frame) | the same 0.52 s, trailing the zoom | at the one speed with smooth ends: 0.6 s, at most 6.0° a frame |

The replays: the slider at 0 — the three scenes bit for bit what they were; forced off — unchanged; the defaults — `Scene_1` and `Scene_0bis`
unchanged, `Scene_0` another 63 frames round one approach out, its largest turns the same. ⚠ Not measured in the app (vectored only): a finger held
still mid-turn (the camera waits), an orbit begun during the turn (the gizmo free, the turn finished over the orbit's first millimetres), coming back
in mid-turn. ⚠ As §8 says: at a normal finger speed the half turn still takes about 0.6 s — it is the one-speed rule's.

## 9. STEP C4 — A SPIT'S LEVEL FACES, as briefed (2026-11-16; D-T2; under `chartLayout` 1, in a spit zone only)

The record of what the build is asked to do (its as-built entry follows the audit):

* **The state — one field**, `asmFree`: the free face the gizmo is on (the map it indexes, the facet, its place in the atlas's contour) and the
  HEADING carried, a direction in the face's plane. None everywhere else, with the switch off, outside a spit, under a tilt.
* **The entry — in at the edge** (the form of the tilt's entry, step 2.4d): the frame the place's own facet is a level face. The heading is the
  entry edge's (`entryHeading`: the neighbour's up unfolded — from a tip's triangle: along the body's axis; from a long side: across it); with no
  edge to read (the first frame, a pick-up with the gizmo already there) the layout nearest the picture's own up (`nearestHeading`). One camera turn
  from the pose shown starts there (by the rule, next to nothing); no hold.
* **On the face**: the camera's up IS the heading (`freeHeadingAngle` → `offsetFrame`) — ⛔ the side's (`spitCameraHeading`); the finger is read off
  the picture at every pitch (`fingerInFrame`) — ⛔ the swap above 60° (`fingerSwapped`); the spit's side is frozen: no side change, no crossing, no
  hold in the middle of the face (`spitStep` returns).
* **The exit — out one band past the edge** (`gizmoEdgeMarginMm`, the tilt's exit's own distance): the turn `exitTurnRad(heading, …)`; ONE camera
  turn from the pose shown to the upright camera of the face beyond, the gizmo held; the spit's side read afresh there; the dy hold when the turn is
  over 90° (D-T4) — on this rectangle the half turn alone.
* **Far out, the two variants behind one slider**, `freeFaceSquare`: 0 (N2, the default) the calm kept; 1 (N1) the camera square to the level face at
  every distance (the square camera's share whole there). The owner judges on the device.
* **Not touched**: gravity's tilt, the upright zones, the ridge's crossing, the calm's rules, `Scene_1` and `Scene_0` (no zone: their replays with
  the switch ON stay bit for bit). `spitSide`, `spitCameraHeading`, `fingerSwapped` stay for the bound faces and the switch-off path.
* **The gates**: `mid_check.mjs` (the arrival from a tip: no veer, no turn, no hold, the drag reaches the body's middle); `across_check.mjs` (one drag
  across the face: nothing at its middle, ONE half turn one band past the far edge, then the hold); the replays (off: unchanged; on: `Scene_1` and
  `Scene_0` unchanged, `Scene_0bis` another play, its view's turns no worse).

### 9.1 As built (2026-11-16: `0125445`, an Opus agent; audited by Fable, one completion `28df70c` — §10's hold)

`asmFree` (the free face's map, facet, contour place and the heading carried), `freeFaceFrame` / `freeFaceExit` in the wiring; pure, in
`src/input/free_face.ts`: `contourFaceAt` (a map's facet found on the contour by its normal and plane), `freeEntryHeading`, `freeHeadingAngle` (the
heading for which `offsetFrame`'s up IS the carried heading — solved: the simple "plus below, minus above" is exact only straight up or down),
`exitHoldSign` (§10). The camera's spit branch, `zoneFinger` and `spitStep` each read `asmFree` first. **2038 vectors** (25 for this step; red on
27 mutants). **The gates** (`Scene_0bis`, both switches on, far out):

| the run (one drag, a straight finger) | before (the live build) | C4 |
|---|---|---|
| from the triangle under a tip, 2 mm off the middle, toward the body's middle | the gizmo veers to +79 mm across the middle; the side changes; 334° of view, 18.7° in a frame; the dy hold blocks the last 308 frames; the middle NOT reached | the gizmo stays 2 – 5 mm off the middle; no side change; one entry turn (2 frames, at the rim edge); 76° of view, 6.2° in a frame; no hold; **the middle reached**; the body's axis stays up the glass |
| across the bottom face from the rectangle beside it | the half turn in the MIDDLE of the face | nothing at the middle; **the half turn one band past the far edge**, then the dy hold (the finger must reverse); 6.6° in a frame |
| the same two with `freeFaceSquare` 1 (N1) | — | the same events; 5.0° and 9.2° in a frame |

The replays: switches off — the three scenes identical bit for bit; on — `Scene_1` and `Scene_0` identical bit for bit (no zone), `Scene_0bis` another
play from drag 5: the view's largest turn in a frame 11.9° → 14.1°, its roll's 21.0° → 18.9°, frames with a roll over 10° 46 → 27, none over 20°.
⚠ Known, by design: with `freeFaceSquare` 0 the world's vertical points down the glass in the last part of the face before a far edge (§7: up to
0.44 of its length); an entry costs about one frame of finger (the gizmo held while its near-zero turn runs); the long-side entry seen off the
plane square to the axis leaves the axis up to ~3° off the glass's horizontal. ⚠ Not measured: N1's gizmo hold at the face's edges
(`squareTurning`); the ridge at the top arrived at from a tip (still the old rules).

## 10. D-T4 — WHEN A TURN SETS THE DY HOLD (weighed by the builder at the owner's word, 2026-11-16)

**What the hold is for.** After an exit's turn the face beyond is upright on the glass, and for a face hanging under a top face "up" on the glass
points straight back at the edge just crossed (under a bottom face: "down"). So the ONE finger direction that undoes the crossing is known from the
geometry. It matters only if the finger is still pushing that way — which is the case exactly when that dy is what carried the gizmo over the edge.

| | from 90° (the first proposal) | from 120° (as built) | **from 90°, and only the dy that pushed over the edge (built)** |
|---|---|---|---|
| a rectangle's far edge, crossed by its dy | held | held | held — the same |
| a rectangle's side edge (a quarter turn, crossed by dx) | not held | not held | not held — the same |
| an edge slanted 10 – 30° off the finger's way (a triangle's, a heptagon's: turns of 100 – 120°), crossed by pushing dy at it | held | ⛔ not held: the same dy brings the gizmo back over the edge at once, the layout re-anchors on that edge — a bounce and a turn | held |
| the same edge crossed sideways by a dx, the finger's last dy an old or opposite one | ⛔ held on a dy that crossed nothing — a direction blocked for no reason (the owner's *"there are times I cannot reverse"*, 2026-11-14) | not held | **not held** |

**The rule** (pure, `src/input/free_face.ts`): at an exit over an edge whose outward direction in the face is `e`, with the heading carried `h` —
the turn is over 90° exactly when one dy sign moves the gizmo out through that edge (up on a top face, down on a bottom one); the hold is set on
the finger's dy sign only if it IS that sign. On every face that carries a layout today (rectangles) nothing changes; the difference appears only
on faces D-T5 keeps polar for now. Gravity's tilt keeps its own test (`edgeHoldAt`, 120°) until the half turns become one event (step C5).

## 11. THE TWO SWITCHES ON BY DEFAULT (the owner, 2026-11-16)

After his look on C4 (main `6685f8f`): *"This is good. Commit. For the next deploys always toggle on the two switches by default in all the scenes. Continue next step"*

* **What changes**: `chartLayout` and `chartCalm` are 1 in the defaults — every scene, every device, from the next deploy on. The sliders stay
  (GIZMO & SECTIONS); `?chartLayout=0&chartCalm=0` is the game as it was before the charts (the old detectors live until step 2.5 deletes them).
* **The gates**: with both forced to 0 the three scenes replay bit for bit as the switch-off baseline; with no parameter they replay as the
  switch-on one.
* ⚠ **`Scene_2`** has never been run with the switches on (the owner keeps it out of these passes: *"I will do it myself when I troubleshoot the
  scene"*): with this default it runs the charts' layout too.

## 12. STEP C1 — W11, THE TILT'S ENTRY UNDER A FAST DY (2026-11-16, an Opus agent)

**As briefed**: the fault as measured — `Scene_1`, close in, the automatic tilt made on the cube's top under a FAST dy: the view turns 8.5° in ONE
frame at the tilt's entry (W11, never analysed). Reproduce it (`tilt_check.mjs`, a fast dy; per frame the view's turn, the turn's share, the frame in
force, what changed state), on `Scene_0` and `Scene_0bis` too; find WHICH quantity jumps in that frame and WHY (to test, not to conclude: the way in's
share paced by the finger with no cap on the picture's speed; the square camera's target; the piece's direction ease; the frame set at once while the
turn starts a frame late). Write the root cause here. Build the fix only if it is clear and systematic — the expected form: *from the pose shown, the
share SHOWN never faster than the tilts' one speed* — under `chartLayout` 1 unless the fault is in common code; if it is not clear, or it changes what
the owner has looked at and accepted elsewhere, report the options. The gates: verify, the off replays bit for bit, the default replays explained,
`tilt_check` on the three scenes (the entry's largest one-frame turn at or under the one speed's step, nothing else moved), `edge_noise`, `mid_check`,
`across_check` unchanged.

### 12.1 Measured — what turns in those frames, and why

`tilt_check.mjs` (its default run, 5 px a frame of dy) with every frame's state recorded besides (the camera's TARGET pose before the turn's mix, the
turn's share and angles, the direction's ease, the square camera, the calm, the piece's place — a copy of the probe in the session's scratchpad, the
wiring read through temporary lines, reverted). `Scene_1`, the tilt made on the top at the frame marked ▶ (the approach over: the turn goes by TIME):

| frame | the view (° in the frame) | the camera's target pose (°) | the turn's share k | the camera's turn (°) | the direction's ease (°) | the square camera's normal (° in the frame) | the piece (mm in the frame) |
|---|---|---|---|---|---|---|---|
| 84 | 3.1 | 3.1 | — | — | — | 0 | 17 |
| ▶ 85 | **6.2** | 0.04 | 0 | 0.04 | 6.49 | 6 (its target now the top, 84° away; its share 0.40 → 0.60) | 61 |
| 86 | **8.0** | 1.75 | 0.92 | 1.8 | 6.49 | 6 | 87 |
| 87 – 99 | 2.6 → 6.0 | the same | — (over) | — | — | 6 a frame | 38 – 66 |

**The quantity that jumps is the piece's SHOWN direction** — not the camera's target (it moves 0.04° in the tilt's frame) and not the frame's angles
(`seamRebase` keeps the gizmo, and the piece's raw direction moves 0.04° there too). Two causes, one inside the other:

1. **The ease read too early.** The tilt's one transition (`tiltOn`) reads the gap between the direction drawn before and the new chart's
   (`seamEase`, 6.49°) the moment the frame changes — before the same frame's calm and square camera have run (`calmFrame`). But the tilt has just
   changed the square camera's target (the top's normal), and in that same frame the square camera takes its first step (its normal 6°, its share
   0.40 → 0.60): the raw direction comes back by ~6.5°. The ease is then applied to a direction that no longer needs it: at k = 0 the piece is drawn
   6.45° off the place it had — against the ease's own rule (*at the start exactly the one drawn before*, `seam_turn.ts`) — and the framing of the
   turn (`poseFramingTwo`, which keeps the piece where it was on the glass) turns the camera 6.2° to hold it. The next frame the turn's clock reads a
   whole of 0.04° + 6.49° and advances 0.92 of it at the one speed — 5.97° released, plus the square camera's own step: 8.0°.
2. **Two clocks in one transition (the root).** Every change of frame close in — the tilt's entry, its exit, the ridge's crossing (`poleCross`), the
   spit's crossing — also changes the square camera's target, and the square camera then turns on ITS OWN clock at the one speed (`squareTurn`: 84°
   on a box's edge), while the transition's ONE turn (`asmZoneMix`) runs at the one speed over its own angle from the pose shown to a target that is
   itself turning. On the glass the two add. Measured on the default run of each scene (the view in one frame while both run):

| scene | the transition | the view, a frame (°) | for how long |
|---|---|---|---|
| `Scene_1` | the tilt's entry on the top (above) | 6.2, **8.0** | 2 frames |
| `Scene_1` | the tilt's entry on the bottom (swing 38°) | 5.3, 6.7, then 6.0 | 2 frames |
| `Scene_1` | the tilt's exit by dx (a quarter turn) | **8.7 → 8.0** | ~10 frames (the run's largest, 8.7 — not the entry) |
| `Scene_0` | the tilt's entry on the bottom | 6.4, **8.2**, 6.9 | 3 frames |
| `Scene_0` | the ridge's half turn (2.4b) | **8.8 → 8.5** | most of its ~30 frames |
| `Scene_0bis` | the spit's half turn | 6.9, **8.9 → 8.1** | most of its ~30 frames |

**In plain words**: when the frame changes, the game starts ONE camera turn from the picture on the glass — but the camera's "square to the face"
rule starts its own pitch over the edge at the same moment, at the same speed. Each obeys the one speed; together the picture moves up to one and a
half times as fast. At the tilt's entry it shows as a jolt, because the piece's direction is also corrected for a step that the pitch had already
undone in that frame.

The brief's candidates: the finger's pace — not involved (made with the approach over, the turn goes by time); C3's cap — the turn's own clock
already keeps the one speed, the excess is its moving target; the direction's ease — yes (1.); the turn starting a frame late — costs nothing by
itself (the camera's turn is 0.04° at its first frame).

### 12.2 Tried, measured, reverted — nothing of it committed

T1 (the ease read after `calmFrame`) and T2 (T1, and the square camera at its target inside a running turn), their table and figures — moved
word for word → [2026-11-17_package_a_trials_and_gates.md](../history/2026-11-17_package_a_trials_and_gates.md). In short: T1 alone moved the jolt to
the bottom's entry; T2 kept every turn ≤ 6° on `Scene_1` but broke the spit (54.6°): the shape of a fix, not local.

### 12.3 Why it is not built

The cause is structural (a transition's one turn and the square camera's pitch: two clocks, the ease read between them), it lies in code every change
of frame close in shares (the tilt's entry and exit, the ridge, the spit, the zones), and any fix changes how every one of them looks — the ridge's
and the spit's half turns from 8.5 – 8.9° a frame to 6°, their pitch over the edge merged into the one turn — which the owner has looked at and
accepted (2.4b, 2.4c, C4). By the brief and the standing rule (*root cause before patch*): the finding, the numbers and the options; no build. A fix
for the entry alone would be the special case beside the rule.

### 12.4 The options — the owner's

| | what | what the player sees | cost |
|---|---|---|---|
| **A** (recommended) | **The one turn truly one**: while a transition's turn runs the square camera's target is reached INSIDE it (its pitch part of the one turn), and the direction's ease is read once the frame's view is set — at every start of a turn (the tilt's entry and exit, the ridge, the zone's switch, the spit's crossing in the camera's stage, a free face's entry and exit) | every change of frame close in turns the picture ONCE, never over the one speed (today 6.9 – 8.9° a frame); about as long as today (the larger of the two angles at the one speed) | a build across the turn starts; the three scenes' replays change at every transition (T2: `Scene_1` 8.7 → 6.0°) |
| **B** | **A limiter on the picture**: each frame the turn's share held back until the picture moves no more than the one speed from the pose shown, whatever runs beside it | the same cap; the two motions still overlap | the piece's ease would lag the camera's share by a frame; a target turning faster than the speed by itself is not limited |
| **C** | **One shared budget**: the square camera's pitch takes each frame only what the transition's turn leaves of the one speed | the pitch slowed while a turn runs | two clocks kept, coupled — W1's shape (one obstacle, several mechanisms) |
| **D** | **Keep as is** | 8 – 9° a frame at a transition under a fast finger: a jolt of 1 – 2 frames at the tilt's entry, the whole half turn at the ridge and the spit | nothing |

✅ **The owner, 2026-11-16 (evening): *"1- A"*** — option **A**, to BUILD on branch `1.0.147-` (§17); B, C, D not taken.

## 13. STEP C5 — ONE HALF-TURN EVENT (2026-11-16, an Opus agent; W1, W6; D-T4)

**As briefed**: today FOUR places each make *"a crossing that turns the camera and may hold a dy"* — (1) gravity's tilt left over its far edge
(`tiltOff` + `edgeHoldAt`: the hold from 120°, the finger's last dy sign); (2) the ridge crossed in a pole zone (`poleCross`); (3) the spit's change of
side (`spitStep` + `crossingHold`); (4) a free face's exit (`freeFaceExit` + `exitHoldSign`: held when the turn is over 90° AND the finger's dy is the
one that pushed the gizmo out over that side — D-T4; the owner: *"i have no particular opinion. Weigh the pros and the cons and build what is best"*).
Make them ONE event: a pure function in `src/input` (the turn between the up shown and the next face's own up unfolded across the edge crossed; the
hold's sign by the D-T4 rule) and ONE wiring function the four sites call (the frame set at once, the gizmo kept, every angle state set, one camera
turn from the pose shown, the hold); each site keeps only what is truly its own; the dead fields removed; under `chartLayout` 1 — with it 0 the four
sites bit for bit as today. Then measure the spit's top ridge ARRIVED AT FROM A TIP (`Scene_0bis`): the old rules still act there (the finger's axes
swapped above 60° of pitch, `spitCameraHeading`'s side bias) — a fault measured gets its root cause; a fix only if systematic and inside this event;
a change of the rule for the finger's axes is the owner's. ⛔ Not in it: a mouth as a concave edge (W9, moved to the study before step B), the free
face's layout rule, C3's way out, the calm.

### 13.1 The four, as they stood — MOVED (2026-11-17, word for word, to make room)
The table of the four sites read on `1190db2` → [2026-11-17_c5_four_sites_and_as_built.md](../history/2026-11-17_c5_four_sites_and_as_built.md).

### 13.2 The design

* **The rule, stated once** (D-T4 made exact — §10): after a crossing, hold the dy sign `s` when **`s` pushed the gizmo out over the edge** — on the
  glass `s` moves it along the up SHOWN `T`, so `s·T·out > 0` (`out`: from the face left toward the edge, in its plane) — **and `s` would bring it
  straight back after the turn** — `s` then moves it along the next face's up `U`, so `s·U·out < 0`. On a free face's level edge `U` is `−out` (into a
  top face) or `+out` (out of a bottom one), and the pair is EXACTLY §10's (the turn over 90° and the dy that pushed): the free face's exits keep their
  behaviour. Elsewhere it decides what 120° and the last dy sign guessed: a dy sliding ALONG an edge it drifted over is not held when the turn does
  not send it back.
* **Pure** (`src/input/free_face.ts`): `faceOwnUp` (a face's "up" — the holding up laid in its plane; none on a level face), `unfoldAcross` (a
  direction of the face beyond turned about the edge onto the face left's plane — `freeEdges`' own unfolding), `edgeOut`, `crossingHoldSign` (the
  rule), `crossingEvent` (the turn between `T` and the next face's up unfolded, and the hold) — `exitHoldSign` now through `crossingHoldSign`.
* **What each site hands it** (its own, by the rule that shows the picture): (1) `T` the tilt's own up (`map · y`: upright in the tilted frame), the
  faces' world normals; (2) `T` the face left's own up (a bound face is upright); (4) the heading carried and the side's layout (as built);
  (3) the spit's side flips the camera to the mirror view (the same height, the other side of the axis): `T` the up drawn last frame (the side's
  upright camera, `asmCamLast`), `U` its mirror across the side's plane, `out` toward the new side — ⛔ built, measured, withdrawn (§13.3).
* **ONE wiring function** (`crossTurn`): the rebase when the site hands angles (the angle states, the place shown with its eased relocation, the
  band read afresh — (1), (2)); ONE camera turn from the pose shown (paced by the finger on C3's way out), the piece's direction eased from the one
  drawn (a change of frame) or the running ease carried (none); the coast stopped; the hold. Each site keeps its trigger, its frame and its views
  (the calm, the square camera's target, the held zenith heading, the spit's side, the free face's state).
* **Expected**: `Scene_1`'s cube as today (the far edge crossed by its dy: held; a side edge: not); on the heptagon's scenes a difference only where
  the last dy sign was not the one that pushed — each measured below.

### 13.3 As built (2026-11-16, an Opus agent) — MOVED (2026-11-17, word for word, to make room)
`crossingHoldSign`, `crossingEvent`, `crossTurn` and the four sites, the vectors, the gates → [2026-11-17_c5_four_sites_and_as_built.md](../history/2026-11-17_c5_four_sites_and_as_built.md).
⛔ Its spit's hold (the finger's last dy sign, the side off the camera) STANDS: R1 was built and REVERTED (§19). (2026-11-18, DH `1562bd1`) the sign held is the dy pushing now, each crossing's hold replaces the last, the release 8 mm of finger back → `DY_HOLD_REVERSAL.md` §5 – §6.

### 13.4 The top ridge arrived at from a tip (`Scene_0bis`) — measured, nothing built

`ridge_check.mjs` (new, `scripts/probes/`, its runbook `ORBIT_GATES.md` §4): from each tip along the axis, close in and far out, then one drag back;
across the ridge from each side, then back:

| run | what happens |
|---|---|
| from a tip along the axis, close in (both tips) | the gizmo climbs the tip's triangle and drifts over the apex's ridge line (a straight finger follows the triangle's fall line, not the ridge's line: 3.4 → −10 mm off it); 16 mm past the rim the side changes: ONE half turn (the axis from ~110° on the glass to across it, the view 27° → 66° looking down), the hold on the dy that crossed — the drag then blocked 313 frames; after it the finger's dy goes ROUND the axis |
| the same, far out | the turn 30 mm past the ridge line (the −x tip); from the +x tip the drift took the gizmo round the body and down a long side (the view never steep) |
| across the ridge, close in | the half turn 21 – 31 mm past the ridge, then the hold until the drag ends — as designed |
| across the ridge, far out | the half turn **55 – 60 mm past the ridge** (of a face ~150 mm wide) |
| the finger's axes | never against the finger outside a turn (0 of 10 – 51 moving frames a drag; one frame 97° at a crossing); the swap above 60° acts only once the turn has put the axis across the glass — no swap under the finger measured |

**Root cause**: the spit's turn is triggered by the CAMERA's shown direction crossing the vertical plane through the axis (`spitSide`,
`crossingPitch`), not by the gizmo crossing an edge. Close in the square camera follows the gizmo, so the turn lands within 10 – 30 mm of the ridge;
far out the calm keeps the camera near the face's middle and the turn lands ~60 mm into the face beyond (against T4). Arriving from a tip the turn
itself is real — the ridge's faces are bound and upright puts the axis across the glass (O8: a roof entered from its gable end) — and its hold is
right (the same dy brings the gizmo back: the withdrawn rule proved it); what the player loses is the walk along the top. No hold "for no reason",
no swap under the finger.

**Options — the owner's** (each changes what the player sees):

* **R1** — the spit's half turn on a bound face at the GIZMO's edge, one band past it (the tilt's and C4's trigger), the camera's side set by that
  event, the hold by §13.2's rule with the face beyond's own up (known at an edge). Removes the far-out lag; the spit then the fourth site in full.
  A rebuild of the spit's camera heading on bound faces (W3's second half).
* **R2** — keep (the turn within the calm's lag far out).

✅ **The owner, 2026-11-16 (evening): *"2- R1"*** — **R1**, to BUILD on branch `1.0.147-`; R2 not taken. **The ridge arrived at from a tip**
(the table above): *"3- I don't want to change what is currently built: it looks good on the screen. Record and do nothing. We may reopen if we need
when we build game scenes later on."* — **KEPT AS BUILT**, nothing changed for it (§17). ⛔ R1 built then REVERTED (§19): far out from the −x tip it mirrored and enlarged that turn.

## 14. PACKAGE T1 — THE TEST SCENES, as briefed — MOVED (2026-11-16, word for word, to make room)
The six test shapes, what was run on each and what was flagged → [TILTED_POLE_TEST_SCENES.md](TILTED_POLE_TEST_SCENES.md) §14.

## 15. THE TEST SCENES — FINDINGS — MOVED (2026-11-16, word for word, to make room)
F1 – F9, the control, AFTER C2W and WHAT REMAINS → [TILTED_POLE_TEST_SCENES.md](TILTED_POLE_TEST_SCENES.md) §15.

## 16. PACKAGE C2W — C2's WIRING ON GRAVITY'S CAPS: W5 AND W7, as briefed (2026-11-16, an Opus agent; under `chartLayout` 1)

* **The contract**: on a FREE face reached under gravity's layout (a pole zone's cap — the cube's top) the heading shown is the one CARRIED IN by the
  entry edge, by the same pure functions C4 uses in a spit zone; and a tilted frame's face map is built in the shape's own box, so that a cap that is
  not an axis-aligned rectangle (the turned box, the L, the triangle) has its facets where its faces are. ONE rule for a free face whatever the kind
  of its zone: where the spit's and the pole's wiring can share one function, they do.
* **W5 — the design**: the tilt (`tiltOn`) keeps its test (the atlas's: a CAP with square layouts, `capTiltHeading`), but its heading is the layout
  whose up is the heading carried in — `freeEntryHeading(freeEdges(…), from, …)`, the function C4's spit entry calls, `from` the face of the place
  the frame BEFORE the gizmo stood on the cap (the tilt is made one frame after: it reads last frame's place) — and only the nearest to the up
  shown when there is no edge (the approach arriving with the gizmo already on the cap, §3.3's fourth row). ⛔ Today: the layout nearest the orbit's
  yaw SNAPPED to the world's axes (`tiltHeading` → `snapHeading`): on the box turned 30° a yaw over its side lands 30° off that side's own heading,
  and the nearest candidate can be the neighbour's ([`TILTED_POLE_TEST_SCENES.md`](TILTED_POLE_TEST_SCENES.md) §15 F2: 90° off, the view turning 120° over the entry). The entry's own facet found on the
  contour as C4 finds it (`contourOfFacet`): one wiring function serves both entries. A pole held at a void's mouth (W9, the gizmo not on the cap)
  keeps today's heading — the study before step B.
* **W7 — the design**: the frame's map is built in the box of the placed parts' own vertices READ IN THAT FRAME — the rule of the world's map (the
  parts' box, `shellBox`) in the frame's axes — ⛔ today the world box's eight corners turned (`tiltBox`), loose for any frame off the world's
  axes. ⚠ Not the contour's corners: the contour is the main planes' polytope and leaves a proud part outside it — its faces would be clipped. A
  bound equal to the turned world box's within float noise keeps the turned box's number (an axis-aligned shape: bit for bit). One function for
  every frame the map is built in (a tilt's, a zone's).
* **Expected**: `Scene_0`, `Scene_0bis`, `Scene_1` — nothing the gates see changes (on a box over a side the snapped yaw already gives that side's
  layout); the switch off bit for bit. The gain on the test scenes (merged INTO their throwaway branch): T_e's entries on the entry edge's layout.
* **Not here**: W8 (the square camera's target on a cap with no layout) and RINGS — unless a direct consequence of W5 / W7.

### 16.1 As built (2026-11-16: `e56f34f`, an Opus agent)

* **W5**: `capTiltHeading(…, along)` (`orbit_charts.ts`) — `along` the heading carried in: the candidate whose F-vertical lies nearest it (a tie: the
  first), unwrapped next to today's, today's number itself when it is that candidate. In the wiring ONE entry function, `freeEntry` (the contour's
  face, the side shared with the place before, `freeEntryHeading`), called by a spit's free face (`freeFaceFrame`, C4) and by the tilt (`tiltOn`, on
  the world's map, when the cap is the gizmo's own place and free); `asmPlaceWas` (new, reset with the orbit's state) keeps the place before the one
  shown — the tilt is made one frame after the place reached the cap. A pole held at a mouth (W9) and `nextTiltHeading` (a cap right after a tilt's
  exit: no convex contour has one) keep the yaw's nearest.
* **W7**: `frameBox` (`orbit_tilt.ts`) — the parts' vertices turned into F, their bounds; a bound within `FRAME_BOX_NOISE_M` (1 nm) of `tiltBox`'s
  that number (`Scene_1`'s real faces sit 0.6 nm inside its box: kept exact). `faceMapOf` builds every frame's map in it (a tilt's, a zone's) under
  `chartLayout` 1; `tiltBox` otherwise.
* **Vectors**: `tests/free_face_caps.test.ts` (17), five pinning files updated; **2088 vectors, 164 files**; red on 12 mutants (the report).
* **Measured** (baseline: the same gates at `28827c6`, recorded before the change): the default replays of the three scenes identical in every frame
  (a second run; the first run's `Scene_0bis` differed by ≤ 2.9e-9 from frame 3 — the runs' own noise, the second run equal to the baseline); the
  switch off: the same noise only (`1e-6`: never; that path is untouched). `tilt_check` (default, off, `out`, `ridge`, `pole`), `mid_check`,
  `across_check`, `edge_noise` (top, side): every output line identical to the baseline's.
* **The test scenes** (the rebuild branch merged INTO `1.0.146t-`, `a9d11c2`; `t1_walk.mjs`): **T_e** (the box turned 30°) — entries off the entry
  edge 4 of 10 → **1 of 10**: the three a quarter off (90°: the re-entries after the up and right exits, the bottom's first) now 0.0°, the view over
  them 120° → 90° (the square camera's pitch alone); the view in all 9952° → 8584°, frames over 6° in a timed turn 429 → 305. ⚠ The one left is the
  FIRST entry after the approach (35.9°, unchanged): the camera still pending, 38° off square ([`TILTED_POLE_TEST_SCENES.md`](TILTED_POLE_TEST_SCENES.md) §15's artefact) — not shown to be the layout. **T_d**
  and **T_f**: identical before and after (an axis-aligned square cap; the spit). `Scene_1` on this probe: every entry 0.0° but the first (4.8°, the
  same pending camera) — no baseline on the same probe version.
* **W7 found offline, not in a scene**: a long flat box (0.8 × 0.2 × 0.3 m) turned 30° or 45° — under two of its top's four layouts the tilted map
  built in the turned world box had ALL six facets virtual; in `frameBox` six real (vectored). On T_e (0.5 × 0.3 × 0.3) both boxes give six real
  facets — [`TILTED_POLE_TEST_SCENES.md`](TILTED_POLE_TEST_SCENES.md) §15's "not found" stands.
* ✅ **The owner, 2026-11-16 (evening)** (§17): **W8** — D-T5 MAINTAINED (4), nothing built; **RINGS** — *"Record and do nothing"* (5), nothing
  built; the frame box's scope (`frameBox`, W7) — the question WITHDRAWN, kept as built (6). Both may be reopened when game scenes are built.
* **Not built — what each needs**: **W8** (close in on a cap with no layout, the square camera's target the face left — F3, F4, F6): no direct
  consequence of W5 / W7 (such a cap has no layout to carry); it needs D-T5 reopened by the owner — a layout square to the entry edge on any polygon
  (the free face's rule, `freeEdges` already gives one per side) or the cap's normal as the target with the polar orbit kept. **RINGS** (F5): as [`TILTED_POLE_TEST_SCENES.md`](TILTED_POLE_TEST_SCENES.md) §15
  lists. ⚠ An entry with no edge reads the camera's up: looking level it has nothing in the cap's plane and the first layout is taken (C4's rule too).

## 17. THE OWNER'S DECISIONS OF 2026-11-16 (evening) — recorded on branch `1.0.147-`

His words, in full: *"1- A / 2- R1 / 3- I don't want to change what is currently built: it looks good on the screen. Record and do nothing. We may
reopen if we need when we build game scenes later on. / 4- Maintain D-T5. This kind of geometry probably means that the piece has a rotation symetry
axis around the gravity axis so D-T5 makes sense. Just record as we may reopen if we need when we build game scenes later on. / 5- Record and do
nothing. We may reopen if we need when we build game scenes later on. / 6- I don't understand what is this box, and what is the question. ... Explain
in layman's term what this is about or withdraw the question. / Build that in a branch 1.0.147- so I can reverse to branch 1.0.146- if I don't like
the results."* And that night: *"Progress as much as you can without asking me questions. I wish to finish the orbit charts work tonight."*

| # | the question | his answer | what follows |
|---|---|---|---|
| 1 | W11, the tilt's entry under a fast dy (§12.4) | *"1- A"* | **BUILD** option A — the one turn truly one — on `1.0.147-`; built `fe06c2c`, `c53f54a`, ⛔ REVERTED `6e56dfc` (the owner, 2026-11-17: *"Revert and then deploy"*) — it brought a circle of the camera at a cap's entry close in ([`BOTTOM_FACE_CIRCLE_REGRESSION.md`](BOTTOM_FACE_CIRCLE_REGRESSION.md)); W11 stands as before |
| 2 | the spit's half turn (§13.4) | *"2- R1"* | **BUILD** R1 — the turn at the gizmo's edge — on `1.0.147-`; built `1038a29`, ⛔ REVERTED `21e600d` — it broke decision 3 (§19); ✅ the owner, 2026-11-17: *"Keep as it is right now"* — **R1 DROPPED**, the turn stays as built |
| 3 | `Scene_0bis`'s top ridge reached from a tip (§13.4) | *"I don't want to change what is currently built: it looks good on the screen. Record and do nothing. We may reopen if we need when we build game scenes later on."* | **KEPT AS BUILT**; may be reopened when game scenes are built |
| 4 | a level top that is not a rectangle (W8; D-T5, §5) | *"Maintain D-T5. This kind of geometry probably means that the piece has a rotation symetry axis around the gravity axis so D-T5 makes sense. Just record as we may reopen if we need when we build game scenes later on."* | **D-T5 MAINTAINED** (polar at every distance on such a cap); nothing built; may be reopened when game scenes are built |
| 5 | RINGS ([`TILTED_POLE_TEST_SCENES.md`](TILTED_POLE_TEST_SCENES.md) §15, F5) | *"Record and do nothing. We may reopen if we need when we build game scenes later on."* | **NOTHING BUILT**; may be reopened when game scenes are built |
| 6 | the frame box's scope (`frameBox`, W7, §16.1) | *"I don't understand what is this box, and what is the question. ... Explain in layman's term what this is about or withdraw the question."* | **WITHDRAWN**, kept as built — see below |

**6, in plain words** (the explanation given to him, after which the question was withdrawn): when the camera goes square to a face, the game
redraws its map of the faces from that direction, and first measures a box round the placed parts along it. C2's wiring measures that box from the
parts' corners, so that it fits a part set at an angle; it uses it for every redrawn map, and no game scene shows a difference. It stays as built —
a matter for the later surface work (the study before step B, §6).

**Not in this chain**: step B; anything on 3, 4 or 5; any change of the game beyond A and R1; any push or deploy. ⚠ R1 moves where the spit's half
turn is triggered, also on the ridge arrived at from a tip (3): the builder of R1 measures that arrival before and after and reports any change.

## 18. PACKAGE A — W11, OPTION A: ONE TRANSITION, ONE TURN (as briefed, 2026-11-16 night, an Opus agent; branch `1.0.147-`) — ⛔ REVERTED `6e56dfc`, the record

**The contract** (§12.4 A, the owner's *"1- A"*): while a transition's turn runs the square camera's target is reached INSIDE it — one clock; the
piece's direction ease read once the frame's view is set, at EVERY turn start; the picture never faster than `tiltRollDegS` (6° a frame) in any path.
The frame change itself unchanged (at once, the gizmo kept, every angle set). **The design** (the wiring holds the state, the rules pure in `seam_turn.ts`):
1. **The square camera inside the turn**: while `asmZoneMix` runs the square camera stands at its target — its normal AND its share (1 close in or on
   a free face, else 0) — so the turn's end pose is the final one. ⛔ Its own turn (`squareTurn`) and its share's own ease beside the transition's.
2. **A target changed while a turn runs** (the gizmo free: the finger-paced entry, the way out) is a change of frame: the turn RESTARTED from the pose shown.
3. **The ease read once the view is set**: a turn's start keeps the direction drawn before it (`dirFrom`); the gap is read after the calm and the square
   camera (`calmFrame`) — the tilt's entry and exit, the ridge, the zone's switch, the spit's side (its turn starts in the camera's stage: read the next
   frame), a free face's entry and exit; the turn's clock waits for that read as it waits for its axis.
4. **The share shown never over the one speed**: the timed turn and the way out (as built); the finger-paced entry (`seamTurnStep`'s FINGER: at most the
   speed's step over the turn's whole angle); the square camera's own share when no turn runs (its step capped by the angle it turns the direction).
**Expected**: every change of frame close in turns the picture once, ≤ 6° a frame (today 6.2 – 8.9); the ridge's and the spit's half turns slower.

### 18.1 As built (2026-11-17 night: `fe06c2c`, then `c53f54a`, Opus agents; base `e79d820`) — `git revert c53f54a fe06c2c` undoes A: ⛔ DONE, `6e56dfc`
`seam_turn.ts`: FINGER capped and waiting for the angle (`seamTurnStep`), `squareShareStep` / `nlerpAngle`, `squareRestarts`, `seamStepRad`; the wiring:
`squareFrame` (at its target inside a turn, else its share capped), `seamEaseRead` after `calmFrame` (the gap from `dirFrom`; the turn's axis and
framing rule read afresh), every clock waiting for it, `turnRestart`. Two causes found while building, both fixed in the rule: (a) where the camera
follows the eased direction (the world's frame) its angle GROWS with the ease in the frame — the clock's step solves for it (`seamStepRad`; ⛔ 6.19° in
the first frame of `Scene_1`'s exit by an edge); (b) the spit's turn (begun in the camera's stage) kept the axis read before the square camera was at its
target — 285° of view the far way round for a 93° pose (`Scene_0bis`'s top ridge from a tip): now re-read. 17 vectors (`one_turn.test.ts`), red on 13
mutants; 10 pins updated; **2075 vectors**. The gates of `fe06c2c` (base → `fe06c2c`) moved word for word → [2026-11-17_package_a_trials_and_gates.md](../history/2026-11-17_package_a_trials_and_gates.md).

⚠ Not equal, not judged: `mid_check` could not park the gizmo 2 mm off the middle on A (its climb lands elsewhere: the gizmo held longer), so its walk
measured another path. The replays are another play from the first transition (`Scene_1`, `Scene_0` drag 19, `Scene_0bis` drag 5): every earlier drag
ends on the same gizmo (0.000 mm); in that drag the gizmo is held 1 – 4 frames longer (the turns' pace) and the refused finger moves it 23 – 266 mm
less; `replay_health` clean, no frame over 20°. ⚠ Still over 6° with NO transition: a drag while the square camera turns on its own at a vertical edge
(7.6 – 8.0°: its 6° plus the spring's lag) — not in A's list; the owner's to decide whether that edge is a transition too. ⛔ No device look yet.

**The second commit, `c53f54a`** (the first audit's blocker, fixed at its root): on `Scene_0bis`'s spit, the free face's exit, the turn's END pose
went on moving under the rig's own lags (the camera's leash catching up after a drag, the calm's ease) while the turn ran; the clock reads only the
angle from the start pose to the end, so the picture turned 6.66, 6.36, 6.17, 6.06° in four frames (`across_check`). Now the share DRAWN is capped in
the camera's stage (`zoneMixPose`): `shownShareCap` bisects the largest share whose picture turns at most the one speed's step from the pose drawn last
frame, the picture's turn MEASURED by `poseTurnRad` (the one rotation between two poses' axes, look and roll together — the gates' own measure); the
clocks carry on from the share drawn (`turnShareDrawn`; the way out's progress by `seamOutShareInv`, the smoothstep's inverse); a turn ENDS where it is
drawn whole (no longer in its clocks). 6 vectors (`one_turn.test.ts`), pins updated (`pose_about_piece`, `way_out_blend`); **2081 vectors** (165 files). What it changed (its second
audit's measures): `across_check`'s walk 6.6 → 6.7 → **6.0°** in a frame (base → `fe06c2c` → `c53f54a`); `Scene_0bis` (`tilt_check`) the frames in a
turn 541 → 613, the whole turn 3476 → 3544°; the spit's free-face entry and exit turns ~10 frames longer; `ridge_check`'s walk back 58 frames in a turn
(40 before). ⚠ One frame of 6.36° left at share 0 — a spit turn's first frame: the end pose's own motion under a drag, not the turn's share. Open,
the owner's → [`RND5.md`](../../00_CORE/queue_notes/RND5.md) (package A, its list).

## 19. PACKAGE R1 — THE SPIT'S HALF TURN AT THE GIZMO'S EDGE (2026-11-17, an Opus agent; branch `1.0.147-`, base `a1a52f0`)

**As briefed** (§13.4 R1, the owner's *"2- R1"*): on a face of a spit zone that is not level, the half turn fires when the GIZMO crosses the edge — one
band past it, as every other crossing — the hold by the one rule (`crossingHoldSign`); the spit's camera heading on those faces rebuilt accordingly (W3's
second half), so that far out the turn no longer lands 55 – 60 mm into the face beyond the ridge. Bound by decision 3: the top ridge reached from a tip
keeps its turn's size, the direction held and whether the walk goes on — only WHERE it fires may move. Unchanged: C4's level faces, `Scene_1`, the tilt.

**As built — `1038a29`, ⛔⛔ REVERTED by `21e600d`** (decision 3 broken, below; the code is `a1a52f0`'s again — this is the build's record; ✅ the owner, 2026-11-17: *"Keep as it is right now"* — R1 is DROPPED):
* **The side is the gizmo's** (`spitFaceStep`, once a frame after the band's reading and a free face's frame): on a bound face of a spit the side its
  WORLD normal leans to (`faceSide` — none within the side's 2° of square: the triangle under a tip's end). The band (2.4d) keeps the face left until the
  gizmo is one band past the edge, so the change is read there. A side where none was (the zone's switch, a free face's exit — whose own turn is the
  one): set silently. A CHANGE, only at a crossing (the banded facet changed this frame) over an EDGE: THE ONE EVENT (`crossTurn`), the hold by
  `crossingEvent` (the up drawn last frame, the face left — `asmSpitN`, the face beyond); no hold to set: a hold of another crossing ended.
* **Two faces met only at a tip's apex** (`metAtPoleOnly`: both have a corner at the zone's pole, fewer than two corners shared) are no edge: the side
  waits for the next edge. ⛔ Read as an edge (the first build): in `Scene_0bis`'s seeded replay (drag 21) the gizmo passed over the apex from the top
  triangle to one two places round; the turn's end pose swung half round the tip with the calm, the piece and its aim swapped places on the glass (the
  two-target framing's separation at 179°) and the picture rolled the long way — 60.6° in one frame. That framing (`poseFramingTwo` at a separation
  near 180°) is not changed here: no edge crossing reaches it in the gates below.
* **The heading on a bound face** read on the side's view (`spitSideView`): the camera's direction as it is on the gizmo's side (today's heading, exactly),
  MIRRORED across the vertical plane through the axis while the camera lags on the other — the heading keeps the side's sign, continuous across the plane.
  ⛔ The camera's own direction with the gizmo's side: below ~73° its level part outweighs the side's bias, the heading passed through its zero as the
  camera came over (half a turn in a few degrees of path — vectored).
* **Deleted**: the side read off the camera (`spitStep` only reads one where none is known), `crossingPitch`, `overAxisPitch`, `SPIT_OVER_AXIS_MIN`,
  `crossingHold`, `asmSpitU` (→ `asmSpitN`, the face left). Their 9 vectors (`polar_zone.test.ts`: the hold on the last sign; the five of the crossing
  over / under the axis; the three on the camera's path). **New**: `spit_face_side.test.ts` (16), 6 pins moved; red on 14 mutants; **2088 vectors** (166).

**The gates** (baseline: every gate at `a1a52f0`, then R1; the outputs in the session's scratchpad `r1/base`, `r1/after2`):

| gate | result |
|---|---|
| the replays | `Scene_1` and `Scene_0`: IDENTICAL in every frame (2794 / 2794). `Scene_0bis`: another play from drag 4 (frame 254, its first change of side); the view's largest turn a frame 13.4 → 11.8°, its roll 14.4 → 13.1°, frames over 10° 36 → 23, none over 20°; no gizmo step over 150 mm |
| `tilt_check` (default, `ridge`, `rim`, `out`, `press`, `pole`) | `Scene_1`, `Scene_0`: every output line identical. `Scene_0bis`: holds equal (13, 2, 12, 8), the largest frame equal or lower (7.6, 6.0, 5.8, 7.0), the turns in all lower (3544 → 3326°, 660 → 604°, 2580 → 2284°, 1799 → 1634°); `rim`, `press` identical |
| `across_check` (±1), `edge_noise` (top, side) | identical walks (the free face's exit unchanged: 245° / 242°, 6.0°, the hold 932 / 933 frames); `edge_noise` identical outputs |
| `mid_check` (its setup mended — `ORBIT_GATES.md` §4) | the walk as at the base: the middle reached, the side changed 0 times, one turn (the entry), 72°, 6.2° at most |
| `ridge_check` across the ridge (close in / far out, both sides) | **far out the turn 60.0 → 4.5 mm and 54.7 → 9.3 mm past the ridge**, then held as close in (320 / 318 frames; before: the hold ended 3 frames after, 60 mm deep); close in 30.8 → 16.2 and 21.4 → 6.8 mm; the view's turn a frame ≤ 6.0° (6.6, 6.7 before) |

**Decision 3 — the ridge from a tip, before → after** (`ridge_check MODE=tip`): close in (+x / −x tip) the turn fires 20 / 11 mm earlier along the axis
(231 → 251, −218 → −229 mm: at the rim instead of 16 mm past it), to the SAME end pose (the axis across the glass, 66° looking down), the same dy held,
the walk blocked as before (313 → 316, 313 → 315 frames); the view 125 → 118° and 121 → 114° in all, at most 6.6 → 4.6° and 6.6 → 4.1° a frame. ⚠ Far
out from the −x tip the gizmo drifts over the ridge the OTHER way (the finger's mapping follows the side now read from the gizmo's triangle, not the
camera's): one turn 12.5 mm past the ridge (30 mm before), the walk's dy held and the walk blocked as before (311 frames both); the turn the mirror of
the one before — the axis on the glass 92° → 6° (93° → 169° before), the view 166° in all (151°); 7.4 → 10.3° in one frame, a drag frame before the
turn: the bias of `spitCameraHeading` (60° → 75°) fading in under a fast climb (no turn running, the camera on the gizmo's side). From the +x tip (the
gizmo round the body, the view never steep): a turn of one frame at the tip's ridge line, no hold, the walk goes on as before (106° in all). The walks
back: the same events and numbers. ⛔ Judged within decision 3 by the builder — WRONGLY (the audit): far out from the −x tip the setup's side −1 → +1,
the drift the other way (−27.6 mm off the middle, +45 before), the turn mirrored AND larger (79.6 → 96.0°, the view 151 → 166°), a 10.3° frame added;
decision 3 lets only WHERE it fires move → REVERTED (`21e600d`). Cause: the side (and the finger's mapping) read off the gizmo's tip triangle. Open, the
owner's: R1 with that case's side off the camera (a special case beside the rule), decision 3 relaxed far out from a tip, or R2 (as today).
⚠ Not measured: the owner's records of 2026-11-14 (not replayed); a device. ⛔ No device look.
