/**
 * EVERY TUNABLE, AS PLAIN DATA. ⛔ No engine types, no imports from the renderer.
 *
 * ⭐⭐ ONE CONSTANT LIVES IN EXACTLY ONE PLACE. Carried rule (`L1`): when a tuning
 * value existed in both a debug tool and production, the two silently drifted. The
 * debug sliders must write THESE fields; nothing may keep its own copy.
 *
 * ⛔ ALL DISTANCES ARE MILLIMETRES ON THE PHYSICAL SCREEN (`core/units.ts`), never
 * pixels. All angles are DEGREES. All times are MILLISECONDS.
 *
 * ⚠ NOT ONE OF THESE NUMBERS IS MEASURED YET. They are starting points so the build
 * runs, and every one is a `MEASURE` row in the queue. Do not quote them as if they
 * were derived — the previous project's most expensive constant was borrowed from
 * another row's derivation and inherited that row's question, not just its number.
 */
/**
 * ⛔⛔ THE CAMERA'S NEAR PLANE, IN METRES — duplicated here ON PURPOSE so the config
 * validator can refuse a zoom range that would clip the scene away.
 *
 * ⚠ `render/scene.ts` is where it is actually SET on the camera, because `minZ` is a
 * per-camera Babylon property and this layer imports no engine. Keeping the number in
 * two places is exactly what `one constant, one place` forbids, so it is exported
 * from here and `scene.ts` reads it — it does not keep its own copy.
 */
import { distanceTurningPoints } from "./orbit";
import { FREE_TURN_MAX_DEG, ROLL_FOLLOW_MS } from "./roll_follow";
import { UPRIGHT_ALIGN_DEG_PER_MM, UPRIGHT_FROM_DEG, UPRIGHT_FULL_DEG, UPRIGHT_MAX_DEG_S } from "./upright";

export const CAMERA_NEAR_PLANE_M = 0.01;

export interface GestureConfig {
  // ── §1.1 motion state, a POSITION DEADBAND ──────────────────────────────
  /**
   * ⭐⭐⭐ THE DEAD RADIUS, in millimetres on the glass. A finger inside it of its anchor
   * is `STATIONARY` and emits NOTHING; beyond it, rules receive the **excess only**.
   *
   * ⛔⛔ IT IS THE ONLY MOTION THRESHOLD, and it replaced four — `stillSpeed`,
   * `stillTime`, `moveEnterDistance` and `moveExitDistance`. The owner's model (A11):
   * *"stationary should mean a deadband around the touchpoint position (independently of
   * the time)."*
   *
   * ⭐ It is also **A9's deadband**, so no rule needs a second one: the excess-only form
   * is what stops a still finger turning a held object, and it is applied once, at the
   * source, for every rule at the same time.
   *
   * ⚠ It must exceed the MEASURED `pointerNoiseMm` by `SETTLE_NOISE_MULTIPLE`, or a
   * resting finger reads as moving. Asserted in `validateGestureConfig`.
   */
  motionDeadbandMm: number;
  /**
   * ms — how long a finger must emit NOTHING before `MOVING` gives way to `STATIONARY`.
   *
   * ⛔ NOT a settle timer, and not on the path a hand complained about: LEAVING
   * `STATIONARY` is instantaneous, and the deadbanded delta never waits for this.
   * ⭐ It exists for one structural reason: while the finger moves, the anchor is dragged
   * to sit **exactly on** the dead radius, so when the finger stops it rests ON the
   * boundary and the measured noise straddles it. Without this, the state flickers on
   * roughly half of all samples — and a bigger radius does not help, because the anchor
   * follows it out.
   * ⚠ Small on purpose: a tenth of the settle timer it replaced. `IN5`, by slider.
   */
  restConfirmMs: number;
  /**
   * ⭐⭐⭐ **HOW MANY OF A POINTER'S OWN EVENT INTERVALS OF SILENCE MEAN IT HAS STOPPED.**
   *
   * > *"Make sure we pick a ms number which will be OK for all the mobile devices when I deploy my
   * > game, not only for my tablet today."* — the owner, 2026-09-24
   *
   * ⛔⛔ **A FIXED MILLISECOND THRESHOLD CANNOT BE RIGHT FOR BOTH ENDS OF THE MOBILE RANGE.**
   * Browsers dispatch pointer input once per frame per pointer, so the interval between a
   * pointer's events is the FRAME interval: ~8 ms on a 120 Hz phone, **47–87 ms measured on the
   * owner's tablet** (production build, one and two fingers). ⚠ Any constant is either unsafe
   * there or sluggish on the phone. ⭐ So the rest window is `factor × this pointer's median
   * interval`, floored at `restConfirmMs` and capped at `REST_CEIL_MS`.
   *
   * ⚠ `2.5` survives one or two missed dispatches. ⛔ Below `2` a single dropped frame reads as a
   * stop, which is the defect this replaces; the validator refuses it.
   */
  restGapFactor: number;

  /**
   * ms — the TIME CONSTANT of rule 6's inertia. ⭐ The owner asked for the object to
   * behave *"a bit like physics applying a force to the object with some inertia"*
   * rather than teleporting with the finger, so it follows a CRITICALLY DAMPED target
   * (`input/follow.ts`): it accelerates out of rest and decelerates into place, and
   * never overshoots.
   * ⛔ `0` disables it exactly — the object is pinned to the finger, which is the only
   * setting that can be checked against rule 6's tracking factor. Keep it reachable.
   * ⚠ A GUESS, and on this project's record almost certainly the wrong one: every gain
   * set by hand was raised from mine. `IN5`, by slider.
   */
  translateInertiaMs: number;
  /**
   * The DAMPING RATIO of rule 6's inertia — Unity's `linearDamping`, expressed
   * dimensionlessly so it means the same thing at every `translateInertiaMs`.
   * ⭐⭐ THE KNOB FOR "CATCH-UP". `1` is critically damped: the slowest approach that
   * never overshoots, and dragged at a steady rate the object trails for ever by
   * `2·τ·rate`. **Below 1 it accelerates through the gap**, trailing only `2·ζ·τ·rate`,
   * and arrives with a small overshoot — which is what a mass on a spring does and what
   * the owner meant by *"more acceleration catch-up after the inertia is overcome"*.
   * ⚠ Far below 1 it RINGS, and ringing reads as a bug rather than as weight. `IN5`, by
   * slider — nobody should guess this one.
   */
  translateDampingRatio: number;
  /**
   * ms — how far AHEAD of the finger rule 6's phantom target sits, along the finger's
   * own smoothed motion.
   * ⭐⭐ IT HAS A DISTINGUISHED VALUE, not a taste: the follower trails by `2·ζ·τ·rate`
   * and the phantom leads by `lead·rate`, so at **`lead = 2·ζ·τ`** the two cancel
   * EXACTLY and the object sits on the finger at every drag speed — while keeping all
   * its mass in the transients. For the shipped `τ=7.6 ms, ζ=0.2` that is **3.04 ms** —
   * ⚠ and the shipped lead is 0.2 ms, a fifteenth of it. The landmark is real and the hand
   * did not want it.
   * ⚠ Above it the object runs AHEAD of the finger; below, it still trails. The price of
   * any lead is overshoot when the finger stops dead, because the phantom is still out
   * in front. ⛔ `0` disables it exactly, and that is the behaviour every rule-6 vector
   * written before this existed was measured against.
   */
  translateLeadMs: number;
  /**
   * ms — the softness of that spring: its time constant, and also exactly when the drift
   * reaches its peak (see `impulseForPeak`). Bigger is slower and lazier.
   * ⚠ IT HAS ITS OWN SLIDER EVEN THOUGH ONLY ONE WAS ASKED FOR, and the reason is this
   * project's own record: **every guessed number here has been wrong** — four gains moved
   * by a hand, a simulated recommendation halved, a computed landmark rejected. A
   * softness nobody can reach is a softness that stays at my guess.
   */
  translateSwayTauMs: number;
  /**
   * degrees — how far a drag must swing before the scene reacts AGAIN, mid-drag.
   * ⛔ Without this the sway fired only when the finger started moving, and
   * `motionState` does not fall back to STATIONARY until 150 ms below 6 mm/s — so a hand
   * reversing at speed never went still and the scene sat frozen through the whole
   * shake. ⚠ Found by finger, not by a suite.
   */
  swayTurnDeg: number;
  /**
   * mm/s — the drag speed at which `translateSwayMm` is the amplitude you get.
   * ⭐⭐ THE SWAY SCALES WITH HOW FAST THE OBJECT SETS OFF: the impulse is proportional
   * to the drag speed, as a viscous coupling would be, so a slow drag nudges the scene
   * gently and slowly while a fast one throws it further AND quicker — the excursion
   * still peaks at `translateSwayTauMs`, so a bigger one covers that ground faster.
   * ⚠ Clamped to ×0.3…×3 (`input/sway.ts`): a fast throw reaches twenty times this and would
   * otherwise fling the rest of the scene across the view.
   */
  swayReferenceSpeedMmPerS: number;
  /** ms — the softness of that spring, and when the swing peaks. */
  rotateSwayTauMs: number;


  // ── §1.3 the recognizer ─────────────────────────────────────────────────
  /**
   * ⭐⭐ **THE SNAP CONE, in degrees** — how far from ANTI-PARALLEL the FollowerFace and the
   * PioneerFace may be and the snap still fire (`D100`). ⛔ It was `pioneerCandidateConeDeg`, the
   * fuchsia offer's cone; the offer is DELETED (`D109`, the owner, 2026-09-27: *"Fuchsia cone is
   * used for snap: rename it snap cone angle and move it to snap slider"*) and the cone is the
   * snap's alone. ⚠ The HitFace's own fuchsia contour stays; it never read this. ⭐ *Aligned* is
   * read as **ANTI-PARALLEL** — the mate sense, `D78`'s.
   */
  snapConeDeg: number;
  /**
   * ⭐ `D125`: the opacity of a body's transparent CONTOUR — the margin around its coloured core,
   * tinted in the body's own colour. `0` hides it; `1` draws the whole body solid.
   */
  pieceContourAlpha: number;
  /**
   * ⭐ The scene's shadows: `0` off, `1` on, `2` **AUTO** (`D138`) — on, unless the device measures
   * too slow for them after boot (median frame time over `autoShadowBudgetMs`), then off for the
   * session. Only a scene with lighting casts any. (The owner, 2026-09-28: 10 fps → 20 fps without.)
   */
  shadowsOn: number;
  /** ⭐ `D138`: the median frame time, ms, a device must beat to keep AUTO shadows — 33 ≈ 30 fps. */
  autoShadowBudgetMs: number;
  /**
   * ⭐ (2026-11-13, W4) a Blender scene's DEBUG LAYERS over its look (`render/model_import.ts`, `core/model_catalog.ts` `layersShown`): `0` the look
   * only, `1` + the collision pieces (`UCX_`, red), `2` + the face proxies (`UFM_`, cyan) and their ghosts (yellow), `3` all.
   */
  modelLayers: number;
  /**
   * ⭐ How strongly a scene model's materials take their light and reflections from the environment (`scene.environmentIntensity`;
   * `Assets/Environment/sky_sand.hdr`). `0` = none (the chrome reflects black, as before it), `1` = as generated.
   */
  envIntensity: number;
  /** ⭐ (2026-11-13) the scene's contact shadows (ambient occlusion) on (`1`) or off (`0`) — where the scene asks for them; a cost per frame. */
  aoOn: number;
  /** ⭐ (2026-11-13) a scene model's STAGE shown: `0` the boot (the parts in their heaps — where a level starts), `1` the final (every part at its goal). */
  modelStage: number;
  // ⛔⛔ (2026-12-01, GM13-G0b — `SCENE_2_REWORK.md` §4.1 D-S3) `browseArriveMm` (the browsed centre's finger travel) DELETED with the browse glide
  /** ⭐ (2026-11-14) the boot's POP AND TUMBLE (`core/boot_anim.ts`): played (`1`) or the heaps shown at once (`0` — the default since 2026-12-01, GM13-G0b). */
  bootAnimOn: number;
  /** ⭐ (2026-11-14) the boot's animation (every part at once): the pop (ms), the hold in the air (ms), the fall from 3 units (ms — sets gravity). */
  bootPopMs: number;
  /** ⭐ each piece's hold between the pop and the fall is drawn between these (ms) — the owner: "random, clamped between 50 ms and 100 ms". */
  bootHoldMinMs: number;
  bootHoldMaxMs: number;
  bootFallMs: number;
  /** ⭐ (2026-11-14) the landing's rebound, % of the part's radius (the owner: "a very small rebound"). */
  bootReboundPct: number;
  /** ⭐ (2026-11-14) the turns about the world's pitch axis while falling (the owner: "rotate 360"): + the top toward the camera, − away. */
  bootTurns: number;
  /** ⭐ (2026-11-14) the camera's distance at the boot animation's start (m), pulled back to the game's by its end; `0`: no pull back. */
  bootCamFromM: number;
  /** ⭐ (2026-11-14) the camera's yaw off the front at the boot animation's start (degrees), swept to 0 by its end; `0`: no sweep. */
  bootCamYawFromDeg: number;
  /** ⭐ (2026-11-14) the IDLE ORBIT (`core/idle_orbit.ts`): on (`1`) / off (`0`); after how long without a scene input (s); its yaw and pitch swing
   *  each side (degrees); one loop (s); the catch back: by the finger's travel (mm), or in time for an input without a delta (ms). */
  idleOrbitOn: number;
  idleOrbitAfterS: number;
  idleOrbitYawDeg: number;
  idleOrbitPitchDeg: number;
  idleOrbitPeriodS: number;
  idleCatchMm: number;
  idleCatchMs: number;
  // ⛔ `D183`: `goalPositionTolM` / `goalAngleTolDeg` are deleted — a GRABBED piece is placed within the snap's own
  // margins (`captureOffsetMm` on the glass, `snapConeDeg`); one never grabbed within the two below.
  /** ⭐ `D183`: mm ON THE GLASS a piece never grabbed may sit from its goal and count as placed (the owner: 1 mm). */
  ungrabbedGoalMm: number;
  /** ⭐ `D183`: degrees a piece never grabbed may be turned from its goal and count as placed (the owner: 1°). */
  ungrabbedGoalDeg: number;
  /**
   * ⭐ `D170`: a demo scene's duration, seconds, from its first move to its last (the 1 s lead-in not
   * counted). The owner: *"the complete demo can be adjusted to run between 10 s to 1 min"*.
   */
  demoDurationS: number;
  /** ⭐ (2026-11-13) the background's share of night blue, % (0 = the scene's own; 95 at most) — `core/lighting.ts` `backgroundMix`. */
  backgroundBluePct: number;
  /**
   * ⭐ How far every highlight floats off the face or edge it marks, in mm ON THE GLASS — the face
   * fills and contours, the aligned outline, the PioneerFaceCursor (×3). One CSS pixel by default.
   */
  highlightLiftMm: number;
  /**
   * ⭐ `D165` — the OPACITY of the face fills: the cyan FollowerFace and the amber Pioneer face a press fills
   * (`D162`). `1` is the solid fill they were; lower lets the part show through (the owner, 2026-09-29: *"make
   * the amber and cyan face highlights less opaque (provide a slider for that below highlight offset slider)"*).
   */
  faceHighlightAlpha: number;
  /**
   * ⭐⭐ **THE COLLISION ALLOWANCE** (`3D6`, redefined by `D136`), millimetres on the glass: how far a
   * body may SINK into another — contact is allowed, only a deeper overlap is refused. It is the
   * margin a hand has to line a piece up within to slide it into a slot of zero clearance, and the
   * substep of the path check (so a move cannot tunnel). ⚠ Was *the gap every pair is kept apart*,
   * which made `Scene_1`'s touching slots unreachable. ⛔ Must be > 0. Name kept: renaming a tuned
   * number loses its baseline.
   */
  collisionSkinMm: number;
  /**
   * ⭐⭐ (prototype, 2026-10-13, `COLLISION.md` §12) THE ORBITED PIECE'S GAP, millimetres IN THE WORLD (not on the glass — it must not change
   * with the camera): the piece rests this far from any part it is pushed against, and is never closer than half of it. The owner: *"1- ok"*
   * to a fixed ~1 mm gap. ⛔ Must be > 0: at 0 the rule is the penetration test again, its history and its locks.
   */
  pieceGapMm: number;
  /**
   * ⭐ (prototype, 2026-10-13, §12) THE SOLVER'S WORK CAP — the most gap queries one frame's orbit step may make; past it the rest of the step
   * waits for the next frame (never dropped). It replaces the 4 ms clock budget: a count is the same on every device and in every test.
   */
  pieceSolverQueries: number;
  /**
   * ⭐ (prototype, 2026-10-13, the third audit; `COLLISION.md` §12quater) THE ORBIT DRAG'S OWN DEADBAND, mm on the glass — paid once when an axis
   * enters motion and again after each pause; smaller than `motionDeadbandMm` (3.5) so a restart costs less. ⛔ Never under 3× the measured
   * pointer noise (the audit's 1 mm would let a resting finger's noise leak through — the very wobble it exists to stop).
   */
  orbitDeadbandMm: number;
  /**
   * ⭐ (prototype, 2026-10-13, the fifth audit; `COLLISION.md` §12sexies) how long the orbit drag must PAUSE before its band re-arms, ms — a
   * hesitation shorter than this keeps the drag live (⛔ re-armed at the device's own rest window, a careful stop-and-go approach lost 46–87 %
   * of its travel, measured). ⚠ A guess with a slider.
   */
  orbitBandRestMs: number;
  /**
   * ⭐⭐ (2026-10-14, the owner: *"In the attached configuration the green piece is declared having achieved its goal: this is wrong: not centered, not aligned in quad rotation."*) THE ORBITED PIECE'S GOAL MARGINS, IN THE WORLD — mm and degrees. ⛔ It was judged by a grabbed part's:
   * the snap's 10 mm ON THE GLASS at the camera's distance (182 mm at 4.25 m, measured) and 15° — loose on purpose for a part the capture then
   * pulls exactly, far too loose for a fine placement: 35 mm off and 12° off read as placed.
   */
  orbitGoalMm: number;
  /** ⭐⭐⭐ (2026-11-12, `CLOSE_IN_CONTACT.md`; was `hoverApproachMm`, the slide's reach) THE CONTACT BAND (mm, in the world): the resting face looking at a placed
   * part's face within it — the contact readout lit (the shadow, the face, the outline; display only). */
  contactBandMm: number;
  orbitGoalDeg: number;
  /** ms of motion buffer the release reads (`trimBuffer`) — the lift speed and the recognizer's speed. */
  flickWindow: number;
  /**
   * ms. The trailing window the LIFT SPEED is averaged over.
   * ⛔⛔ NOT THE LAST SAMPLE PAIR. A browser emits `pointerup` at whatever position
   * and time it likes — very often repeating the last `pointermove` coordinates —
   * and a two-sample estimator reads that as a dead stop. ⚠ It once decided the (since deleted,
   * `D110`) flick; it is a readout now. See flick.ts.
   */
  flickLiftWindow: number;
  // ⛔ `flickLiftSpeed`, `flickDistance`, `flickPurity` are DELETED with the flick (`D110`); the two
  // windows above survive — the release buffer and the lift-speed readout still read them.

  // ── THE UNSNAP'S RAPID MOVE (`D100`) ─────────────────────────────────────────
  // ⛔ These were the eviction shake's window and leg (`A4`); the shake is DELETED (`D107`) and the
  // unsnap, which borrowed them (*"same sliders as eviction shake"*), keeps them under its own name.

  /**
   * mm. Typical position noise of ONE pointer sample from a resting finger.
   * ⭐⭐ A DEVICE PROPERTY, not a preference, and it is what decides whether a
   * curvature can be measured at all. ⚠ Measured trivially on a device: hold still
   * and read the spread. `IN5`, and it is the first one to measure — several other
   * thresholds are only defensible relative to it.
   */
  pointerNoiseMm: number;

  // ── §1.3 taps ──────────────────────────────────────────────────
  // ⭐ NOT IN THE SPEC. They were added because §1.4 / rule 2septies made a double-tap the
  // way a constraint was evicted (deleted since: a double tap on a body is the undo, `D111`),
  // and §1.3's state machine stopped at TAP. Recorded in `Claude/10_INPUT_TOUCH/INDEX.md`.

  /**
   * ms. A press released LATER than this, having never moved, is a HOLD -- not a
   * TAP. ⛔ §1.3 bounds TAP only by distance, so without this a finger resting for
   * ten seconds and lifting is a tap, and two of those clear a constraint stack.
   */
  tapMaxDuration: number;
  /**
   * ms from the first tap's RELEASE to the second tap's PRESS.
   *
   * ⚠⚠ **IT BRIEFLY GATED THE MODE TOGGLE, AND NO LONGER DOES.** A tap cannot be known to
   * be single until this window passes with no second one, so the toggle was held for it —
   * and a hand rejected the lag: *"it shall be immediate."* ⛔ So this number decides ONE
   * thing again, §1.3's double tap — which in this model is the difference between one mode
   * switch and a switch-back plus a camera reset.
   * ⚠ Unity's equivalent (`InputSettings.multiTapDelayTime`) defaults to 750 ms and
   * `MultiTapInteraction.tapDelay` to 2 × the tap time; ours is 300 ms against a 250 ms tap.
   */
  doubleTapWindow: number;
  /** mm between the two taps' press points. */
  doubleTapSlop: number;

  // ⛔⛔ (2026-11-13, the owner: *"remove the zoom function entirely"*) §2 rule 4, the pinch zoom, deleted: `pinchDeadband`, `gainZoom`.

  /**
   * Metres. ⛔⛔ THE NEAR-PLANE FLOOR, AND IT IS LOAD-BEARING. `render/scene.ts` sets
   * the camera's `minZ` to 0.01 m because Babylon's default of 1 put this
   * metre-scale scene entirely inside the near plane — a black page with no error
   * anywhere. A zoom able to drive the radius below the near plane recreates that
   * silently, so this must stay comfortably above it.
   */
  cameraRadiusMinM: number;
  /** Metres. The far end of the zoom. */
  cameraRadiusMaxM: number;

  // ── §2 rule 1 — camera orbit, on a three-ring surface ───────────────────
  // ⭐⭐ THE ORBIT STOPS SHORT, and these six numbers are what it stops at. Three
  // rings — TOP, MIDDLE, BOTTOM — each with a RADIUS and a HEIGHT about the orbit
  // centre. The camera rides a quadratic surface through all three and cannot leave
  // it, so there is no pole to gimbal at: the poles are simply not reachable.
  // ⚠ Owner's request, 2026-09-14. Heights must increase bottom → middle → top or
  // the surface folds back on itself; asserted in `validateGestureConfig`.
  /** Metres. Radius of the BOTTOM ring — the lowest the camera may orbit. */
  orbitBottomRadiusM: number;
  /** Metres. Height of the BOTTOM ring, below the orbit centre (so negative). */
  orbitBottomHeightM: number;
  /** Metres. Radius of the MIDDLE ring — the camera passes through it, level on. */
  orbitMiddleRadiusM: number;
  /** Metres. Height of the MIDDLE ring. `0` puts it level with the orbit centre. */
  orbitMiddleHeightM: number;
  /**
   * ⭐ Prototype (green box), 2026-10-02: a FOURTH ring between the bottom and the middle (`orbitLower…`), on when 1 — four rings
   * evenly spaced in the elevation parameter (bottom 0, lower ⅓, middle ⅔, top 1). 0: the three rings as ever.
   */
  orbitLowerRingOn: number;
  /** Metres. Radius of the LOWER ring (the fourth, between the bottom and the middle), when on. */
  orbitLowerRadiusM: number;
  /** Metres. Height of the LOWER ring, when on — between the bottom's and the middle's. */
  orbitLowerHeightM: number;
  /** Metres. Radius of the TOP ring. ⚠ `0` is legal: directly overhead. */
  orbitTopRadiusM: number;
  /** Metres. Height of the TOP ring — the highest the camera may orbit. */
  orbitTopHeightM: number;
  /**
   * mm of finger travel over which the orbit CENTRE migrates to a newly chosen
   * barycentre, instead of teleporting there.
   * ⛔ Millimetres, not milliseconds: a time-based blend keeps moving after the finger
   * lifts, and the owner asked for it to follow *"the progress of the delta
   * position"*. ⚠ `0` is legal and reproduces the old jump, for an A/B.
   */
  orbitBlendDistanceMm: number;
  // ⛔⛔ (2026-11-13, the owner: *"remove all the float sliders which are currently set to zero"*) `cameraLeashDeg` (0), `cameraSettleDelayMs` (0),
  // `cameraFollowMs` (0) deleted with what read them, and `boxGainInsideLeash` (0.35, inert with no leash).
  /** ⭐ Prototype: the camera's yaw offset from its orbit position, degrees — so the green box does not hide the yellow target. */
  cameraYawOffsetDeg: number;
  orbitPieceYawFactor: number;
  /** ⭐⭐ (2026-10-18, the owner) THE TOP ROLL's band: over a crossing (a horizontal face) the half-round turns only while the view is within this
   * many degrees of straight above (below) — elsewhere the camera stays upright in the curve's vertical plane (°, 2–60). */
  topRollBandDeg: number;
  /** ⭐ (IN14 §4.1) the zone's margin round the piece's sphere on the glass (mm). */
  pieceZoneMarginMm: number;
  /** ⭐ (IN14 §4.1) the zone's smallest radius on the glass (mm) — a finger's target. */
  pieceZoneMinMm: number;
  /** ⭐ (IN14 §4.1) the zone's largest radius, a share of the glass's short side — room outside it always. */
  pieceZoneCapShare: number;
  /** ⭐⭐⭐ (2026-11-26, IN14 §9) the piece orbit's gain ←→: a multiplier on the scene orbit's degrees per mm of dx (`sceneOrbitDegPerMm`). */
  pieceTurnGainX: number;
  /** ⭐⭐⭐ (2026-11-26, IN14 §9) the piece orbit's gain ↑↓: a multiplier on the scene orbit's degrees per mm of dy. */
  pieceTurnGainY: number;
  /** ⭐ (IN14 §4.4) the desktop's roll by A + dx: degrees per mm. */
  pieceRollDegPerMm: number;
  /** ⭐⭐⭐ (2026-11-26, IN14 §9.1) the piece roll's gain: a multiplier on both roll inputs (the twist's angle, A + dx's degrees). */
  pieceRollGain: number;
  /** ⭐ (IN14 §4.3, D-P5) the lit quad changes only for a direction nearer by this (°). */
  pieceTurnLitHysteresisDeg: number;
  /** ⭐⭐ (2026-10-19, the owner) THE TURN GOVERNOR on a curve that passes over the gizmo (a horizontal face): at most this many degrees of camera turn
   * (view and roll together) per mm of dy — the dy gain lowered where the camera would turn faster (°/mm). */
  /** ⭐⭐⭐ (2026-10-28, the owner) THE ORBIT: 0 — AROUND THE ASSEMBLY (dx yaw, dy pitch ±85°, two fingers' / Shift + drag's dy the approach to the gizmo the
   * ray finds — `input/assembly_orbit.ts`); 1 — along the gizmo's 2D curve, as built to 2026-10-25 (kept whole, *"I may revert later on"*). */
  orbitMode: number;
  /** ⭐ (2026-10-28) the look point is the gizmo within this distance of the piece (m) (`lookShare`) — ⛔ the close-in LOCK it once set is deleted (Step 1). */
  assemblyLockDistM: number;
  /** ⭐⭐⭐ (2026-11-04, the tilted orbit's rebuild, Step 2) THE SHELL's offset (mm): the piece and the camera on the smooth shell round the placed parts' box beyond it, onto the gizmo within it (`input/orbit_shell.ts`). */
  orbitShellOffsetMm: number;
  /** ⭐⭐ (2026-11-04, `1.0.95-`, the owner: *"add a slider for gizmo position and one for orbit angles"*) THE PIECE'S LAG BEHIND THE GIZMO, in two parts:
   * the gizmo's position the piece and the camera follow (its foot on the shell), eased with this time constant (ms; 0: at once — the ring is never eased) */
  gizmoEaseMs: number;
  /** ⭐⭐ …and the orbit's angles (yaw, pitch, zoom), on a critically damped spring of this time constant (ms; 0: at once) — the travel counts that share the
   * orbit's spring with it (the piece's entry, its aim, the centre's return) */
  orbitSpringMs: number;
  /** ⭐⭐⭐ (2026-11-18, `FAST_ORBIT.md` §12.4, §14 — FO3 S1) THE PICTURE A FOLLOWER OF THE LOGIC: the time (ms) the camera's roll about the line through
   * the piece and its look point takes to catch up the logic's (critically damped; 60 – 600) */
  rollFollowMs: number;
  /** ⭐⭐⭐ (FO3 S1) a change of frame whose whole angle is under this (deg, less `FREE_TURN_TOL_DEG`) makes no timed turn: the gizmo free, the picture
   * follows; 90 or more: today's timed turn (over 0 – 90). ⛔ (R6) its 0 (the shadow, no follower) deleted with its path */
  freeTurnMaxDeg: number;
  /** ⭐ (UD1) within this of the vertical (deg) the picture is the logic's pose — gravity has no direction on the glass there (0 – 45) */
  uprightFromDeg: number;
  /** ⭐ (UD1) from this off the vertical (deg) the picture fully upright; a smoothstep between (0 – 60; at or under `uprightFromDeg`: a step there) */
  uprightFullDeg: number;
  /** ⭐ (UD6b, fix round 1) the pace of the picture's REST toward upright, everywhere (deg a second; 0 = at once: law U as first built); the carry of the
   * logic's own roll is at once whatever this is (0 – 2 880) */
  uprightMaxDegS: number;
  /** ⭐ (C4) the carried up's alignment a dx pays near the vertical (deg of the picture's turn per mm of finger dx) (0 – 20) */
  uprightAlignDegPerMm: number;
  /** ⭐ (C7) the carried up: the gizmo still for the whole half turn (1); 0: never held by it */
  uprightHalfHold: number;
  /** ⭐⭐⭐ (2026-11-21 night, `PICTURE_REBUILD.md` §4.3a item 7 — R3-FIX) R5's far top rule as decided (D-H13 – D-H19) behind its own switch: 1 = R5 as built; 0 = H2 / H3 exactly (⛔ R6: `pictureOne` deleted) */
  pictureFarTop: number;
  /** ⭐⭐⭐ (2026-11-21, `PICTURE_REBUILD.md` §4.2 — R3a, D-P3 (a)) THE BAND: far ↔ close a change of target over his last this-many mm of approach finger before the unlatch (0.65 m) — the follower's pose to the logic's by place (mm; 0: none) */
  pictureBandMm: number;
  /** ⭐⭐⭐ (2026-11-25, `APPROACH_CAMERA_JITTER.md` §7 D-J1 — A1-a) 1: at the unlatch the picture's hand-over holds the WHOLE pose — the view's angles, the look
   *  point, the piece drawn and the eye's distance (the pose drawn the frame before), closed by the one share (the way out's); 0 = the angles only (`3b7a479`) */
  pictureHandWhole: number;
  /** ⭐⭐⭐ (2026-11-25, `APPROACH_CAMERA_JITTER.md` §7 D-J2 — A2-a) 1: the band the way IN's rule only — its share held at 0 from the unlatch until the piece is
   *  beyond the band's far edge or latches again (the way out's one payer its own share); 0 = the band by place both ways (`3b7a479`) */
  pictureBandWayIn: number;
  /** ⭐⭐⭐ (2026-11-25, `APPROACH_CAMERA_JITTER.md` §7 D-J4 — A3-p) 1: the follower parked close in IN ITS OWN CONVENTION — the direction whose pose drawn (the
   *  owner's camera offsets) has the turntable's heading, so at the unlatch it starts where the picture is; 0 = the turntable's ψ fed as the direction's (`3b7a479`) */
  followParkOwn: number;
  /** ⭐⭐⭐ (2026-11-25, `APPROACH_CAMERA_JITTER.md` §4.4 B-a) 1: the carried up's framed line decided ON THE GLASS — the view's direction where the piece and
   *  the look point are one place there (their separation within 5 mm on the glass), the line through both from 15 mm, blended between; 0 = 3 world mm (`3b7a479`) */
  framedLineGlass: number;
  /** ⭐⭐⭐ (2026-11-25, `APPROACH_CAMERA_JITTER.md` §4.5 C-a) 1: the gizmo's ring and its sections drawn at the base's lag for the gizmo's TRAVEL only — the
   *  approach's own share of that lag (its moves of the base along the piece's oblique ray) taken out; 0 = the base's whole lag (`3b7a479`) */
  gizmoLagTravel: number;
  /** ⭐⭐⭐ (2026-12-03, `SCENE_2_REWORK.md` §4.10, `SCENE_WORKFLOW.md` §10.3 C16) 1: through the piece zone's gesture (its turn, roll, face tap, undo) the
   *  camera keeps the pose it was drawn with when the gesture began, blended back to the picture's once it is over (`pictureHold`); 0 = the code before
   *  (`7bb92c85`: the camera hung behind the piece's lift at its pose NOW — it slid 105 mm through a roll of `Scene_2`'s case, 138 mm through a turn) */
  zoneCameraHold: number;
  /** ⭐ (F2, D-F6) the follower's ONE ease: a critically damped spring on the sphere (ms) */
  followMs: number;
  /** ⭐ (F2, D-F1) the camera goes round the vertical this far from it far out (deg; 0 = no detour) */
  followPoleDeg: number;
  /** ⭐ (H2) a gap at an edge under this is paid by the follower's spring, from it the follower's own turn (deg) */
  followTurnMinDeg: number;
  /** ⭐ (H2, D-H6) the turn's pace: 1 his own orbit pace at the crossing whenever faster than close in's speed (`tiltRollDegS`), 0 close in's speed */
  followTurnPace: number;
  /** ⭐⭐⭐ (H3, F-2 — the owner: *"let's clamp the realignment speed (slider)"*) the 180° realignment's top speed far out (deg a second; 0 = no clamp) */
  followTurnMaxDegS: number;
  /** ⭐⭐⭐ (2026-11-22, `CAMERA_FOLLOWS_GIZMO.md` §19, D-H20 — his back and forth at a facet change far out) the far turn aimed at the reading where the gizmo
   *  waits (F-3's place shown) (1); 0 = at the finger's reading, `4dbd704` frame for frame */
  followTurnAtGizmo: number;
  /** ⭐⭐⭐ (2026-11-22 evening, `CAMERA_FOLLOWS_GIZMO.md` §20, D-H23) 1: the far jump read at ONE place — the crossing of the calm's source, both sides at this
   *  frame's angles; 0 = `40b8095` (D-H15 as built: last frame's calm — a pace threshold, the gizmo waiting at the edges) */
  followJumpAtPlace: number;
  /** ⭐⭐⭐ (2026-11-22 evening, `CAMERA_FOLLOWS_GIZMO.md` §20.8, D-H24) 1: the far follower's taut leash at HIS FINGER's pace (never under the clamp), as D-H14
   *  was decided; 0 = `9147bd2e` (at the reading's pace — its spikes copied, up to 23.9° a frame at 60 fps) */
  followLeashPace: number;
  /** ⭐⭐⭐ (2026-11-10, POLAR_ORBIT_CLEANUP.md §9.4 — the owner's TILTED POLE) a press on a cap tilts the orbit so the cap is a side (1); off (0): the polar cap as before. ⛔ (2026-11-15, the owner: *"cancel my rule and remove the press action on the orbit"*) no press tilts: 1 the automatic tilt close in (`tiltAutoM`), 0 none. */
  tiltedPole: number;
  /** ⭐⭐⭐ (2026-11-10, the owner: *"limit the speed of the scene tilt at crossing"* → *"one speed for every tilt"*) EVERY tilt — the roll back to upright, the swing of a tilt just made — at this speed (°/s; 0: at once) — ⛔ `tiltRollMinMs` (a whole roll in 250 ms whatever its size) replaced. */
  tiltRollDegS: number;
  /** ⭐⭐⭐ (2026-11-10, the owner: *"at close distance (… xx% of the max distance, make a slider) it toggles on automatically"*) the tilt made by itself as the gizmo enters a top / bottom, within this % of the far distance (off beyond it + 5); 0: never (the press only). ⛔ (2026-11-15) no press tilts: 0 no tilt at all. */
  tiltAutoM: number;
  /** ⭐⭐⭐ (2026-11-11, the owner: *"during the approach … if the gizmo is on a face holding the pole … when the tilted-pole-orbit toggles on there is an immediate alignment of the camera … this does not blend with the approach. I would like to keep the camera orientation when the tilted-pole-orbit toggles on as long as the approach continue, then the camera blends with the new alignment with the delta position mm when the orbit at close in starts"*, *"gizmo moving from first millimeter and also the same for all the faces"*) the automatic tilt's blend: the finger's travel (mm) over which the camera turns into the close-in alignment once the orbit starts (0: at once). */
  tiltBlendMm: number;
  /** ⭐⭐⭐ (2026-11-16, `TILTED_POLE_CLOSE_IN.md` §8, step C3 — D-T1, the owner: *"Find a way to blend properly the camera movement on the way out"*; with
   * the charts) THE WAY OUT OF CLOSE IN: the camera's turn after the automatic tilt is left BY DISTANCE spread over this much of the approach finger's
   * travel outward (mm on the glass; never faster than `tiltRollDegS`; the gizmo free) — 0: the timed turn, the gizmo held, as before (0 … 60) */
  tiltOutBlendMm: number;
  /** ⭐⭐⭐ (2026-11-12, `ORBIT_ANY_SHAPE.md` §8) after an edge that turns the camera round, the dy that crossed held until the FINGER is this far back the other way from the farthest point it reached (mm, a hysteresis — 2026-11-18; ⛔ 2026-11-14 the gizmo's depth in the face beyond) */
  edgeHoldMm: number;
  /** ⭐⭐⭐ (2026-11-13, the pinch is the approach) the approach per mm of the two fingers' spread (× the two-finger dy it replaces — 1 the same pace) */
  approachPinchGain: number;
  /** ⭐⭐⭐ (2026-11-13, `POLAR_ZONES.md`) the polar zones on (1) / off (0) */
  zoneOn: number;
  /* ⛔ (2026-11-16, step 2.5) `zoneValenceMin`, `zoneFacetMinRatio`, `zoneSnapDeg` (D-Z1, D-Z2: the detectors' knobs, `polarZones`) deleted with the game
   * before the charts — the zones are the atlas's frames (`chartZones`) */
  /** ⭐⭐⭐ (D-Z6) upright (S1) up to this angle of the axis from the vertical (deg) */
  zoneUprightMaxDeg: number;
  /** ⭐⭐⭐ (D-Z6) the spit (S2) from this angle of the axis from the vertical (deg) */
  zoneSpitMinDeg: number;
  /** ⭐⭐⭐ (D-Z5) the zone's frame for the whole assembly over this share of the contour's area */
  zoneWholeShare: number;
  /** ⭐⭐⭐ (D-Z7) the gizmo leaves a zone this far past its rim (mm) */
  zoneExitMm: number;
  /** ⭐⭐⭐ (2026-11-16, `TILTED_POLE_CLOSE_IN.md` §3.4, step C4) A SPIT'S LEVEL FACE (a free face, the heading carried): 0 — N2,
   * the camera's direction as built (the calm); 1 — N1, the camera square to the face at every distance (the square camera whole there) (0 or 1) */
  freeFaceSquare: number;
  /** ⭐⭐⭐ (2026-11-18, `LEVEL_FACE_ENTRY.md` §15, §16 — package ES, the silent entry; (iv′) of 2026-11-17 with its two cures) A LEVEL FACE (a free
   * face) entered over an edge: 0 — the entry edge's layout at once (as before); 1 — the picture kept at the entry, turned to the layout by the face's
   * middle, at most the tilts' one speed a frame (the default) (0 or 1) */
  freeEntryUpright: number;
  /** ⭐⭐⭐ (2026-11-12, CLOSE_IN_CONTACT.md step 3) THE CLOSE-IN GAIN (`closeInGain`): the orbit's full gain from this distance of the piece to the gizmo out (m),
   * falling linearly to the contact's */
  orbitGainFullM: number;
  /** ⭐⭐⭐ …the contact's: the gizmo's travel on the surface per mm of finger (mm/mm; the slide's 1 : 1) */
  orbitContactMmPerMm: number;
  /** ⭐⭐⭐ (2026-11-04, the tilted orbit's rebuild, STEP 5 — D5, the owner: *"step 5: ok"*) THE FACES CONTOUR: the placed parts' faces within this angle of
   * a facet's normal are that facet's (deg — `Scene_1`'s slanted block, 15° off −z, is the front's)… */
  facetMergeDeg: number;
  /** ⭐⭐⭐ …and a facet is kept only when the real face area in its plane (its main region, holes closed) is at least this share of its own polygon on the
   * contour (0 … 1) — a frustum's slanted side, a plane cutting the contour across, never tilts the orbit; `Scene_1` keeps exactly its six faces */
  facetMinShare: number;
  /* ⛔ (2026-11-16, step 2.5 — `ORBIT_CHARTS.md` §7.2) the two switches `chartLayout` (the charts' layout, step 2.2) and `chartCalm` (the calm on every side
   * face, step 2.3) deleted with the game before the charts: both always on (their default since 2026-11-16, the owner: *"For the next deploys always
   * toggle on the two switches by default in all the scenes"*) */
  /** ⭐⭐⭐ THE CALM (58d86ff's face-span orbit share, ported 2026-11-04 `1.0.95-` — the owner: *"It shall stay"*): the share of the orbit's angle shown along
   * dx's axis in the middle of a face (0 … 1), its edge zone (% of the gizmo's run along it) and the zone's minimum (cm) */
  faceSpanShareH: number;
  faceSpanZoneHPct: number;
  faceSpanZoneMinHCm: number;
  /** ⭐⭐⭐ …dy's (1 on, 0 off), with dx's defaults */
  faceSpanShareVOn: number;
  faceSpanShareV: number;
  faceSpanZoneVPct: number;
  faceSpanZoneMinVCm: number;
  /** ⭐ (2026-10-28) at an edge the gizmo's face switches only once the ray lands this far past it (mm, in the world — an edge is a place on the assembly) — the quads do not flicker. */
  gizmoEdgeMarginMm: number;
  /** ⭐ (2026-10-28, the optional) the sections the gizmo travels along drawn — green the horizontal one, red the yaw plane's (1 on, 0 off). */
  sectionLines: number;
  /** ⭐⭐⭐ (2026-11-22, `ORBIT_SURFACE_READOUT.md` §5 — package S2) THE READOUT: the landing map's P2 beside today's depth at the gizmo's place — a second
   *  ring (white: land, magenta: nothing to land on) and the HUD's `landing` line (1); 0 = nothing computed, nothing drawn, no line: `3b7a479` frame for frame */
  landingReadout: number;
  /** ⭐⭐⭐ (2026-11-23, `ORBIT_SURFACE_MOUTH_HOLD.md` §6 — package S3, his Q4 (a)) WHERE THE MOUTH'S HOLD ACTS: 0 the hold as built (`3b7a479` frame for frame);
   *  1 never on a cap (H1); 2 never on a cap and only over a void the landing map's P2 leaves open for the held piece (H1 + H2) */
  mouthHoldDomain: number;
  /** ⭐⭐⭐ (2026-11-23, `ORBIT_SURFACE_DRIVE.md` §3.7 — package S4, the build list's item 4) P2 DRIVES: 0 as deployed (`e80a7b0` frame for frame — no
   *  landing query made); 1 the footprint support read on P2 from where the piece is (its wall kept); 2 the support and the gizmo's depth (P2's level less
   *  the piece's reach). `Scene_1` only */
  landingDrives: number;
  /** ⭐⭐⭐ (2026-11-24, `ORBIT_SURFACE_L1.md` §10 — package S11) L1's CAPS BETWEEN PARTS: 0 the face map as LIVE (`19c7f88` frame for frame); 1 the scene's
   *  FILLERS (`content/<scene>_caps.json`, offline) join the face map as a part of their own — the hollow's inner walls glued away, its mouth bridged.
   *  ⛔ Never a solid: P2, the landing and the casts never read them */
  surfaceL1: number;
  /** ⭐⭐⭐ (2026-11-24, `ORBIT_SURFACE_LANDING_CAST.md` §6 — package S14, his word *"proceed with S14"*) P2'S ENGINE: 0 the sums (every pair's Minkowski
   *  sum built ahead, rebuilt at every frame of a turn — LIVE `19c7f88` frame for frame); 1 the cast (`core/landing_cast.ts`: nothing built per pair, the
   *  near pairs cast by GJK at query time — the same answers, the sums NEVER built). `Scene_1` only, as P2 */
  landingEngine: number;
  /** ⭐⭐⭐ (2026-12-01, GM13 G5 — `SCENE_2_REWORK.md` §4.2 D-G5, his word *"go ahead and build all the G's"*) P2 ON `Scene_2`: 1 the landing map
   *  (the readout, the drive) on `Scene_2` too — its parts read as their COLLISION PIECES, each a convex body (placed and held: `render/landing_readout.ts`
   *  `p2Scene`, `heldBodies`); 0 = `Scene_1` alone, as LIVE `393f27d`. `Scene_1` never reads it */
  landingScene2: number;
  /** ⭐⭐⭐ (2026-12-04, `SCENE_2_REWORK.md` §4.12 D-C1 – D-C2) P2 NEVER SINKS THE GIZMO below the matter at its own column (`columnTop`: a contact on a
   *  NEIGHBOUR face, where the held piece overhangs a facet narrower than itself — `Scene_2`'s 27 mm corner facets pinned the close-in orbit): 0 = as
   *  built (`02fd5b4f`); 1 = on `Scene_2`; 2 = wherever P2 drives (`Scene_1` too — his word) */
  landingNoSink: number;
  orbitTurnCapDegMm: number;
  /** ⭐⭐ (2026-10-19) …and on any other curve (a vertical face, no face): the view between rings 2 and 3 slowed to this (°/mm). */
  orbitTurnCapVerticalDegMm: number;
  /** ⭐ Prototype (2026-10-11): the PINK GIZMO (the ring at the orbit centre) drawn (1) or hidden (0). */
  pinkGizmoVisible: number;
  /** ⭐⭐ (2026-10-15, the owner: *"make a slider for non-yellow quad highlight transparency (edges and fill)"*) the non-yellow quads' edge opacity (0 … 1); their fill a quarter of it (`QUAD_UNLIT_FILL_SHARE`). */
  quadUnlitAlpha: number;
  /** ⭐ Prototype (2026-10-12): the ORBITED PIECE's farthest distance from the orbit centre (m) — the rings beyond it are cut (`clampPieceRadiusM`). */
  pieceRadiusMaxM: number;
  /** ⭐ Prototype: the camera's pitch offset from its orbit position, degrees (+ = above). */
  cameraPitchOffsetDeg: number;
  /** ⭐ Prototype: the camera's orbit radius = the green box's + this, millimetres (100–2000, the owner's range). */
  cameraRadiusOffsetMm: number;
  /** ⭐ Prototype: the green box orbit's YAW gain, a multiplier on `gainOrbitYaw` (the owner: *"the green box orbits too fast"*). */
  boxGainYaw: number;
  /** ⭐ Prototype: the green box orbit's PITCH gain, a multiplier on `gainOrbitElevation`. */
  boxGainPitch: number;
  /** ⭐ Prototype: `1` — a piece in its goal cannot be moved or turned (`goal_lock.ts`); `0` re-enables it. */
  lockPlacedPieces: number;
  /** ⭐ Prototype: the green box's ease after the rig, ms (an exponential time constant; 0 = none — it steps with the input events). */
  boxSmoothMs: number;
  /** ⭐ Prototype: when the orbit finger is LIFTED, a camera at rest realigns on a spring of this time constant, ms. */
  cameraCatchUpMs: number;
  /**
   * ⭐ Prototype: how far the scene SWINGS about the yellow target when the green piece orbits, degrees — at the reference finger
   * speed; scaled by it like every sway (`swayScale`), on the sway's spring (`translateSwayTauMs`). 0 = none.
   */
  orbitSwayDeg: number;
  /** ⭐ Prototype: the orbit swing's softness, ms — when it peaks, and how fast it springs back (~5× this to settle). */
  orbitSwayTauMs: number;
  /** ⭐ Prototype: which orbit sway — 0 the swing, 1 the slide, 2 both (`orbitSwayKinds`). */
  orbitSwayKind: number;
  /** ⭐ Prototype: the orbit SLIDE's peak, mm on the glass, at the reference finger speed (scaled by it like every sway). */
  orbitSlideMm: number;
  /** ⭐ Prototype: the green piece's ORBIT INERTIA — its coast's time constant per cm³ of its volume, ms (`inertiaTauMs`); 0 = none. */
  orbitInertiaGain: number;
  /** ⭐ Prototype: WHICH piece the orbit carries — 0 the green frustum, 1 the turquoise hexagonal prism (the SCENE menu); a change respawns it as at boot. */
  orbitPieceKind: number;
  /** Radians of yaw per MILLIMETRE of finger travel. ⛔ Never per pixel. */
  gainOrbitYaw: number;
  /** Elevation parameter (0 = bottom ring, 1 = top) per MILLIMETRE of finger travel. */
  gainOrbitElevation: number;

  // ── mate geometry ───────────────────────────────────────────────────────
  /** ⛔ NEGATIVE. A mate is anti-parallel; see core/mate_connector.ts. */
  mateFacingCos: number;
  /** Residual at which a mate breaks — metres and radians, judged separately. */
  mateBreakLinear: number;
  mateBreakAngular: number;

  // ── THE CAPTURE OFFSET AND THE SNAP ────────────────────────────────────
  // Design of record: `Claude/10_INPUT_TOUCH/spec/APPROACH_AND_MATE.md` §1, §12, §19. ⛔ Born as
  // `A16`'s highlight condition; the white highlight is deleted (`D120`) and the offset is the
  // snap's reach now.
  // ⚠ `MinDistanceBeforeSnapIsConfirmed` is deliberately ABSENT — the hold-off is not
  // built, and `config_debt.test.ts` refuses a tunable nothing reads.

  /**
   * ⭐⭐⭐ **THE CAPTURE OFFSET, IN MILLIMETRES ON THE GLASS** (`D49`, 2026-09-18).
   *
   * ⛔⛔ **IT REPLACED `snapRadiusFactor`, AND IT ANSWERS A DIFFERENT QUESTION.** That field
   * asked *how far apart may two CENTRES be*, in multiples of the scene module `L`; this one
   * asks *how far apart may two SURFACES be*. ⚠ Its `4L` value carries **no information** here
   * — a constant borrowed across a change of question inherits that question, which `METHOD`
   * names as a trap — so this starts from a fresh guess and a hand moves it.
   *
   * ⭐⭐ **MILLIMETRES ON THE GLASS, NOT IN THE WORLD, and that is the owner's rule**: *"if the
   * camera and focus is close to an object, the offset distance in mm shall be less than if the
   * camera and focus are far."* ⛔ `captureOffsetM` converts it per frame through the same
   * tracking factor rule 6 uses, so the offset keeps a constant APPARENT size while never being
   * authored in pixels — `CONSTRAINTS` §6 holds, and the device dependence pixels would have
   * carried is removed by the field of view and viewport height being in the formula.
   *
   * ⭐ **IT HAS A SLIDER**, at the owner's request (*"I want the offset distance to be manually
   * adjustable by slider"*) — the same exception `BreakThreshold` was granted in §8 of the
   * spec. ⚠ Also on the URL as `?captureOffsetMm=12`.
   *
   * ⚠⚠ **15 mm — THE OWNER'S NUMBER, 2026-09-18** (*"set default capture offset to 15mm"*),
   * replacing my 8 mm placeholder. ⛔ It is a JUDGEMENT, not a measurement: nothing here has been
   * put under a finger yet, and the slider is how it gets judged.
   * ⭐ What it means on the glass: at the boot camera (radius 1.5 m) 15 mm works out near **60 mm**
   * of world clearance — three quarters of the `L` = 80 mm module, and still comfortably inside
   * the **148 mm** of air under the parts, so nothing captures at rest.
   * ⚠ A vector asserts that last property against **this** field rather than against a literal,
   * so raising the default far enough to capture the base plate at boot reddens the suite.
   */
  captureOffsetMm: number;
  /**
   * ⭐⭐ **THE SNAP'S OWN TIME** — the owner, 2026-09-26: *"make the snap translation movement faster
   * and more abrupt so the user can feel as if there was a magnet effect."* ⚠ The position half of
   * a snap used to borrow the alignment's 129 ms; this is shorter and rides `magnetEase`, which
   * ACCELERATES into contact. `0` = arrive at once.
   */
  snapMs: number;

  /**
   * ⭐⭐ The seed for the boot scene's three random orientations.
   *
   * ⛔ SEEDED so the scene is REPRODUCIBLE — `?sceneSeed=7` rolls a new one, and the one that
   * showed a defect can always be reloaded. ⚠ Not a gesture tunable and not a slider; it lives
   * here only because this is where URL overrides are parsed and validated.
   * ⛔ `core/random_pose.ts` argues the case.
   */
  sceneSeed: number;
  /**
   * ⭐⭐ **WHICH SCENE BOOTS** — an index into `content/scenes.ts` (the owner, 2026-09-27: *"toggle with
   * a slider between Scene_0 and Scene_1. When the slider is toggled, the corresponding scene boot
   * from beginning"*). ⛔ Read ONCE, at boot: the slider rewrites `?sceneIndex=` and reloads the page,
   * so nothing — bodies, lights, seats, undo, the episode count — survives from the other scene.
   */
  sceneIndex: number;
}

export const DEFAULT_CONFIG: GestureConfig = {
  // ⭐⭐⭐ ONE RADIUS REPLACED FOUR THRESHOLDS (A11, the owner's model). Everything below
  // about re-sizing applies to it, and the reasoning is kept because it is why the number
  // is 2.4 and not 0.8. ⚠ A DEVICE MUST JUDGE IT: it is the commit threshold, the rest
  // test and the jitter deadband all at once now.
  // ⭐⭐ SET BY THE OWNER ON THE GLASS — 2.3 mm on 2026-09-15, raised to **3.5 mm** on
  // 2026-09-16. ⚠ It now sits comfortably above the validator floor (3 x the measured
  // 0.761 mm = 2.283 mm) rather than 0.017 mm above it, so a future re-measurement of
  // `pointerNoiseMm` has room before it refuses the config.
  // ⚠ THE COST, STATED: this is the travel before an object starts moving AT ALL, and it is
  // paid once per axis per gesture — 3.5 mm of dead travel entering a drag, and a 45°
  // entry pays it on both axes. ⭐ It buys a wider axis-purity corridor (A11): a drag
  // wanders further off-axis before the other axis wakes up.
  motionDeadbandMm: 3.5,
  // ⭐ SET BY THE OWNER, 2026-09-15 — a quarter of my guess, which is the fourth time a
  // hand has moved one of my numbers a long way. It only confirms the way BACK to
  // STATIONARY; at 30 ms it is roughly two frames, so the depth gate opens almost as soon
  // as the finger stops. ⛔ Low enough that boundary chatter is the thing to watch for on
  // the next device pass: if depth flickers on and off while the holder rests, this is the
  // number that is too small.
  // ⚠⚠ TRIAL, 2026-09-24. ⭐⭐ DOSE-RESPONSE CONFIRMED on the tablet: 10 ms = rapid toggle and
  // worse jitter, 30 ms = the reported jitter, 50 and 80 ms = holds at MOVING, clean.
  //
  // ⛔⛔⛔ **THE BOUND IS THE FRAME RATE, NOT THE TOUCH PANEL.** Browsers coalesce pointer input
  // and dispatch it ONCE PER FRAME PER POINTER — which is why `getCoalescedEvents()` exists in
  // the W3C Pointer Events spec at all. ⚠ So the interval between two of a pointer's events is
  // the FRAME interval, and a rest timeout shorter than that declares a moving finger still.
  //
  //   60 fps -> 16.7 ms   30 fps -> 33.3 ms   20 fps -> 50 ms   + a dropped frame doubles it
  //
  // ⭐ 100 ms is three frames at 30 fps, or two at 20 fps — a 3D scene on a mid-range phone or a
  // thermally throttled tablet lives in that range, and one hitch must not read as a stop.
  // ⭐⭐⭐ **THE FLOOR AND THE SEED, NOT THE THRESHOLD** (2026-09-24). The rest window is now
  // derived per pointer from its own dispatch interval — see `restGapFactor`. ⚠ This value is
  // what a pointer gets before it has any history, and the shortest window any device may use.
  // ⛔ It was **30 ms** and that was below even a ONE-finger dispatch gap on the owner's tablet
  // (47–68 ms measured), so a steadily moving finger was being declared STOPPED mid-drag.
  // ⭐ 50 ms is three frames at 60 Hz — crisp on a fast phone, and the floor never binds on a
  // slow one because the derived value is larger there.
  restConfirmMs: 50,
  // ⚠ A judgement, with a slider: 2.5 intervals of silence. ⛔ No hand has judged it yet.
  restGapFactor: 2.5,
  // ⚠ A guess, with a slider. Long enough for a deliberate lift-and-replace, short enough
  // that a genuine lift to one finger does not feel stuck. IN5.

  // ⛔⛔ THE HISTORY, KEPT — all four were re-sized 2026-09-15 against the measured floor
  // is a FEEL CHANGE the device must judge: a drag now commits after 3.2 mm instead of
  // 1.5 mm. ⭐ The previous set was sized when `pointerNoiseMm` was BELIEVED to be
  // 0.15 mm; it was measured at 0.761 mm on 2026-09-14 and these were never re-checked.
  // ⚠ Measuring it already exposed one defect in the sagitta guard. This is the second,
  // and it is the same shape: a threshold sized against a number that later changed.
  //
  // ⛔ The binding constraint is the EXCURSION BOUND, which must sit above the noise or
  // STATIONARY is unreachable — 19 consecutive samples must all land inside it, so it
  // needs roughly 3x the RMS floor, not 1x. Everything else follows:
  //   the radius      >= 3 x 0.761  = 2.28 -> 2.4
  //   moveEnterDistance >  moveExitDistance  -> 3.2 (a real gap, or the state chatters)
  //   stillSpeed x stillTime > moveExitDistance -> 6 mm/s x 0.45 s = 2.7 > 2.4
  //
  // ⛔⛔ AND  STAYS AT 6, WHICH IS WHY  HAD TO TRIPLE. Raising
  // the SPEED instead was the first attempt and two existing vectors caught it: at
  // 18 mm/s a deliberate 12 mm/s drag becomes a settle candidate, and it covers only
  // 1.8 mm in 150 ms — so a REAL SLOW DRAG would latch STATIONARY, which under A10 means
  // it would read as a request for DEPTH. ⭐ The discrimination matters more than the
  // latency, so the latency is where the cost was taken.
  // ⚠ THE COST, STATED: after the holder has moved, STATIONARY now takes 450 ms to latch,
  // so depth is available ~0.45 s after a drag ends. ⭐ A finger that is placed and NOT
  // moved starts STATIONARY and waits for nothing, which is the ordinary case.
  // ⭐ Every one has a slider, because IN5 says the slider ships WITH the rule and these
  // four are now load-bearing for a MODE, not only for the (since deleted) flick test.

  // ⭐ CHOSEN ON THE DEVICE, 2026-09-14, together with the damping ratio and the lead
  // below — the three only mean anything as a set. My 90 ms guess read as LAG: at ζ=1 it
  // put the object 17 mm behind the finger at 100 mm/s, and the TRAIL is what a hand
  // judges, not the millisecond count. ⚠ The owner ended up well below my 30 ms
  // recommendation and at a third of my damping ratio — a much lighter, snappier object
  // than the simulation argued for.
  translateInertiaMs: 7.6,
  // ⭐ CHOSEN ON THE DEVICE, 2026-09-14. Less than HALF the 0.65 I suggested — a hand
  // wanted far more catch-up, and more overshoot, than the numbers alone argued for.
  // ⚠ At τ=8 ms the overshoot this buys stays under the measured pointer noise
  // (`pointerNoiseMm` 0.761 mm) at ordinary speeds: felt as acceleration, not seen as a
  // bounce. ⛔ Its slider now stops at 0.5, so ζ=1 — critical damping, the reference
  // every overshoot vector is written against — is reachable only from the URL.
  translateDampingRatio: 0.2,
  // ⭐ 0.5 ms, chosen on the device 2026-09-14 — under a SIXTH of the neutral lead
  // (`2·ζ·τ` = 3.04 ms for the pair above, where a steady drag would leave no gap at
  // all). ⚠ So the answer to "should the object sit exactly on the finger?" is NO: a
  // hand wants it to trail, and wants only a touch of anticipation. The computed
  // landmark turned out to mark the wrong end of the range — worth knowing, since it was
  // the one number here that looked like it did not need a device.
  // ⚠ The HUD prints `lead <set>/<neutral>` so the landmark stays visible as the other
  // two sliders move it.
  translateLeadMs: 0.2,
  // ⭐ 0.8 mm CHOSEN ON THE DEVICE — and it lands almost exactly on the measured pointer
  // noise (0.761 mm), so at an ordinary drag speed the other objects move by about as
  // much as the digitiser's own jitter. ⚠ That is not a coincidence worth reading too
  // much into, but it does say the effect is meant to be felt rather than seen: the
  // ×0.3…×4.5 speed scaling is what makes it visible on a fast drag.
  // ⚠ Still a guess, with a slider.
  translateSwayTauMs: 180,
  // ⚠ Guesses, both with sliders. 50° is "a deliberate change of heading, not a wobble";
  // 120 mm/s is an ordinary drag — the owner's existing amplitude was judged right at
  // *"medium translation velocities"*, so that is the speed it is anchored to.
  swayTurnDeg: 50,
  swayReferenceSpeedMmPerS: 120,
  // ⚠ Still guesses, with sliders.
  rotateSwayTauMs: 180,
  // ⚠ Both placeholders, and a guessed number has been wrong every time on this project.
  // ±35% is a guess at how closely a hand holds two fingers in step.


  // ⚠ The deleted fuchsia offer's 15°, inherited unjudged by the snap (`D109`).
  snapConeDeg: 15,
  // ⚠ A guess with a slider: faint enough to keep the gap between the cores, visible enough to show the faces.
  pieceContourAlpha: 0.1,
  // ⭐ `D138`: AUTO — the device's own frame time decides, once, after boot.
  shadowsOn: 2,
  // ⚠ A judgement with a slider: 30 fps is where a touch drag stops feeling direct.
  autoShadowBudgetMs: 33,
  // ⭐ The look only: the layers are for checking the import, not for play.
  modelLayers: 0,
  // ⭐ The owner, 2026-11-13: *"the chrome is good in blender, but is a black color in the scene render"* — the sky it reflects, as generated.
  envIntensity: 1,
  aoOn: 1,
  modelStage: 0,
  // ⛔⛔ (2026-12-01, GM13-G0b — `SCENE_2_REWORK.md` §4.1 D-S3, his word: *"remove the change of orbit center (currently, when I press/left click and
  // drag the orbit center moves)"*) `browseArriveMm` (12 mm: the browsed centre's finger travel, 2026-11-13) DELETED with the browse glide
  // ⭐ the owner, 2026-11-14: "all the pieces except the floor shall appear with a pop up in the air, then rotate 360 on world pitch while they reach
  // their position on the floor" — the values read off his example videos (the ball: popped in ≈ 170 ms, held ≈ 0.3 s), `BOOT_ANIM_DEFAULT`
  // ⛔⛔ (2026-12-01, GM13-G0b — `SCENE_2_REWORK.md` §4.1 D-S2, his word: *"remove … the introduction where the pieces rotate and land on the floor"*)
  // OFF by default (1 before): the parts laid at once, no camera sweep — the module (`boot_anim_wiring.ts`) and its slider kept (1 = the introduction back)
  bootAnimOn: 0,
  bootPopMs: 170,
  // ⭐ the owner: "shorten the pause between the pop up end and the start of rotation/fall" — 300 first (the ball's beat)
  bootHoldMinMs: 50,
  bootHoldMaxMs: 100,
  bootFallMs: 500,
  bootReboundPct: 16, // the owner: "make the rebound 100 % higher" (6 first), then "a bit more (the rebound is a bit dull)" (12; and two hops now)
  bootTurns: 1,
  // ⭐ the owner, 2026-11-14: "add a backwards approach of the camera from the boot moment until the pieces are set, from r=1.5m to r=3m"
  bootCamFromM: 2.5, // "from 2.5m to 3m" (1.5 first; 2.25 tried, reverted)
  // ⭐ "yaw from -5 to 0 degree (current front)" — the boot's sweep onto the front, with the pull back
  bootCamYawFromDeg: -15, // then "camera yaw from -15 to zero degree at boot" (−5 first)
  // ⭐ the owner, 2026-11-14: "whenever the player is inactive for xx seconds, such small camera orbit triggers on … the camera will catch back its
  // game position with mm of input or ms (if the input is not delta position)" — the loop and swing measured on his video (…081353), `IDLE_ORBIT_DEFAULT`
  idleOrbitOn: 1,
  idleOrbitAfterS: 4, // the owner: "from 10s to 5s", then "from 5 s to 4 s"
  idleOrbitYawDeg: 1.2,
  idleOrbitPitchDeg: 0.5,
  idleOrbitPeriodS: 6.8,
  idleCatchMm: 12,
  idleCatchMs: 300,
  // ⭐ `D183`, the owner, 2026-09-30: *"if a piece was never grabbed, the criteria shall restrict to 1mm on the glass and
  // 1 degree"* — so zooming out cannot place a piece nobody moved.
  ungrabbedGoalMm: 1,
  ungrabbedGoalDeg: 1,
  // ⭐ The owner, 2026-09-29: *"set default demo duration to 23 s"* (30 at `D170`, then 20); a slider in SCENE, 10–60 s.
  demoDurationS: 23,
  // ⭐ The owner, 2026-11-13: "make a slider in the LEVEL so the player can chose its mix of blue" — the scene's own background by default
  backgroundBluePct: 0,
  // ⭐ The owner, 2026-09-28: 0.1 mm (was one CSS pixel, 25.4 / 96 mm). ⭐ Measured safe: it stays ~67/d times
  // above a 24-bit depth buffer's resolution at d metres (the camera's 0.01–100 m planes) — 13× at 5 m, vectored.
  // ⚠ Raise it if a far zoom flickers (a device with a coarser depth buffer).
  highlightLiftMm: 0.1,
  // ⭐ `D165`: *"less opaque"* than the solid fill. ⭐ `D166`: the owner set it, 2026-09-29 — 0.17.
  faceHighlightAlpha: 0.17,
  // ⚠ A guess with a slider: small enough to read as contact, large enough to stay above GJK's noise.
  collisionSkinMm: 0.3,
  // ⭐ the owner's ~1 mm (2026-10-13)
  pieceGapMm: 1,
  // ⚠ a guess with a slider — each query is one GJK pass over the parts within reach
  pieceSolverQueries: 24,
  // ⭐ 3 × pointerNoiseMm (0.761), rounded up — the floor `motionDeadbandMm` is held to
  orbitDeadbandMm: 2.3,
  orbitBandRestMs: 400,
  // ⚠ guesses with sliders: the quads turn exactly, so the angle is only room for rounding
  // ⭐ 10 mm (the owner on the device, 2026-11-12: "Set the snap to 10 mm, not 5 mm")
  orbitGoalMm: 10,
  // ⚠ a guess with a slider (the slide's reach until 2026-11-12)
  contactBandMm: 20,
  orbitGoalDeg: 3,
  flickWindow: 120,
  // ⚠ Placeholder, like every number here. Long enough to span several pointer
  // samples at 60-120 Hz, short enough to still mean "at lift". IN5 measures it.
  flickLiftWindow: 40,
  // ⛔⛔ THE ROLL NUMBERS ARE COUPLED AND ARE SWEPT TOGETHER, against REALISTIC
  // gestures (ellipses with drifting centres) and realistic NEGATIVES (wiggles,
  // sloppy arcs, zigzags). ⚠ Still placeholders — swept against synthetic humanity,
  // not measured on a hand.
  //
  // ⭐⭐ 60°, back down from 120°. The 120° existed because KÅSA could not tell a
  // lazy S-shaped drag from a swirl, so only a large swept angle could. With the
  // HYPER fit the centre estimate does that work instead: swept from 50° to 120°,
  // **every value gives 4/4 realistic swirls and ZERO false positives.** The
  // threshold was paying for a bad estimator, and it cost 16 mm of engagement lag.
  // ⭐ A wide band. A finger swirls anywhere from a tight 5 mm to a lazy 60 mm, and
  // the old [10, 30] silently excluded both ends.
  // ⚠ 150° to DECIDE, swept: the shortest arc at which every realistic swirl
  // commits while no wiggle or sloppy arc does. ⭐ The release cost that used to carry

  // ⭐⭐ SHIPPED AS `beta = 0` ON DEVICE EVIDENCE, AGAINST MY OWN MEASUREMENT.
  // A/B'd by finger on 2026-09-14 (`?rollFilterBeta=0` vs the default) and the
  // filtered version was judged better. ⛔ My metric said the opposite — it scored
  // `beta = 0` as removing 13% of the noise for ~30° per gesture of LAG — and the
  // metric is what was wrong. Two reasons, both mine:
  //   * the synthetic swirl rolled at ~500 deg/s, roughly twice what a hand does, so
  //     the predicted lag (`slope x tau`) was inflated by about the same factor;
  //   * an error-against-ground-truth metric cannot score "feels steady", which is
  //     the thing actually being traded for.
  // ⚠ `beta` is kept, not deleted: the paper's tuning procedure needs it, and `IN5`
  // still has to measure both numbers. `?rollFilterBeta=0.05` makes it transparent
  // again for a future comparison.
  // ⭐⭐ MEASURED on the device 2026-09-14, not guessed: the owner held one finger
  // still and read the meter's floor (`src/input/noise_meter.ts`). FIVE TIMES the
  // 0.15 placeholder that preceded it.
  // ⚠ IT IS A RESTING-FINGER FLOOR, AND GAMEPLAY IS NOT A RESTING FINGER. A moving
  // contact patch is a different regime, and nothing here should be retuned around
  // this number as though it described one. It is used for exactly one thing — the
  // sagitta criterion below — and there it is the conservative direction: too large
  // a noise can only make that rule stricter.
  pointerNoiseMm: 0.761,

  // ⭐ the owner, 2026-10-05 (option 1): Unity's default tap time, for EVERY tap in the game (was 250) — a slider in SCENE
  tapMaxDuration: 200,
  doubleTapWindow: 300,
  doubleTapSlop: 8,
  // ⛔ Fork A — today's behaviour, the only set a hand has closed. 1 = `IN3`,
  // 2 = the owner's third set (inert until specified). See `input/anchor_fork.ts`.


  // ⭐⭐ CHOSEN BY THE OWNER ON THE DEVICE, 2026-09-14, with the tuning menu — the
  // first numbers in this file that are a JUDGEMENT rather than a guess.
  // ⭐ The shape is an ASYMMETRIC WAIST, pinching to 0.36 m level with the objects and
  // opening out at both ends — so the camera is closest looking straight on and draws
  // back as it swings under or over, keeping the whole scene in frame at the extremes.
  // ⚠ ASYMMETRIC since the owner raised the top ring to 1.0 m / 0.55 m on 2026-09-14:
  // the eye is now **1.14 m out at the top against 0.71 m at the bottom**, so a
  // top-down view frames far wider than a bottom-up one. That is the judgement, not a
  // slip — but it means the two extremes are no longer interchangeable, and anything
  // later keyed to "how much of the scene is visible" must ask WHICH end.
  // ⚠ The distance turns exactly once, near the middle ring (the minimum sits at
  // v ≈ 0.42, not exactly 0.5, because the two ends are now unequal) — the
  // two-transitions property the owner asked for, and it holds because the
  // interpolation is shape-preserving. ⭐ Enforced, not assumed: `validateGestureConfig`
  // scans the sweep with `distanceTurningPoints` and refuses more than one.
  // ⚠ Still not a MEASUREMENT: chosen by feel, on one device, at one screen size.
  // ⚠ 2026-09-28: the bottom ring lowered to −1.2 m — the eye is now √(0.5² + 1.2²) = 1.30 m out at the
  // bottom (was 0.71 m), so the waist is deeper and the "1.14 vs 0.71" asymmetry above is historical.
  orbitBottomRadiusM: 0.5,
  // ⭐ The owner, 2026-09-28: the bottom ring lowered to −1.2 m (was −0.5), in every scene's rig.
  orbitBottomHeightM: -1.2,
  orbitMiddleRadiusM: 0.36,
  orbitMiddleHeightM: 0.1,
  // ⭐ prototype (green box), 2026-10-02: no fourth ring by default — a scene turns it on (`OrbitRig.lowerRadiusM`).
  orbitLowerRingOn: 0,
  orbitLowerRadiusM: 0.36,
  orbitLowerHeightM: -0.1,
  orbitTopRadiusM: 1.0,
  orbitTopHeightM: 0.55,
  // ⭐ Chosen on the device by the owner, 2026-09-14. ⚠ `0` reproduces the old jump.
  orbitBlendDistanceMm: 30,
  // ⚠ A GUESS, with a slider. Two fingers of one hand land within roughly 30–80 ms of
  // each other; 120 covers that with margin without being long enough to notice.
  // ⚠ Prototype guesses, with sliders in CAMERA.
  // ⚠ Prototype guesses, with sliders: enough to see the target past the box (~10° on screen), and half the orbit speed.
  // ⭐ The owner, 2026-10-01: *"Set camera yaw offset at 3 degrees, camera pitch offset at 2 degrees"*.
  cameraYawOffsetDeg: 2.5, // ⭐ the owner, 2026-10-05 (was 3)
  // ⭐ prototype, the owner 2026-10-06: around the piece, the gap at the rings' closest, % of the camera's distance from the piece at the
  // resting-face alignment (`scaledGap`)
  // ⭐ prototype, the owner 2026-10-06: *"when in orbit around center, yaw rotate the piece in the other direction"*, *"rotate twice
  // faster"* — before the alignment the piece turns on itself this many times the orbit's turn, in its sense (−1 was the old "against")
  orbitPieceYawFactor: 3, // the owner, 2026-10-06: 3 (was 2)
  // ⭐ prototype, the owner 2026-10-08: the WAY IN (`PieceEntry`) — ONE value for the camera's move to the piece orbit's pose and its view
  // from the gizmo to the piece, the fingers keeping the centre orbit meanwhile; it replaced a 60 mm fade and a 10 mm slerp
  topRollBandDeg: 20, // ⭐ the owner, 2026-10-17/18
  pieceZoneMarginMm: 5, // ⭐ (IN14 D-P2)
  pieceZoneMinMm: 9, // ⭐ (IN14 D-P2) a pick's finger target (`HIT_MM`)
  pieceZoneCapShare: 0.33, // ⭐ (IN14 D-P2) a third of the short side
  pieceTurnGainX: 2, // ⭐⭐⭐ (2026-11-26, IN14 §9.1, his word *"Set the two sliders default to 2.00"*) × 5.1°/mm shipped = 10.2°/mm (0.4 before, D-P16)
  pieceTurnGainY: 2, // ⭐⭐⭐ (2026-11-26, IN14 §9.1, his word)
  pieceRollDegPerMm: 2, // ⭐ (IN14 D-P8)
  pieceRollGain: 8, // ⭐⭐⭐ (2026-11-26, IN14 §9.2, his word *"Set the piece roll gain to default 8.00"*): the twist 8:1, A + dx 16°/mm (3 in §9.1)
  pieceTurnLitHysteresisDeg: 3, // ⭐ (IN14 D-P5) as the carousel's 3°
  orbitMode: 0, // ⭐⭐⭐ (2026-10-28) the orbit around the assembly
  assemblyLockDistM: 0.3, // ⭐ (2026-10-28) the look at the gizmo within 30 cm (the lock deleted 2026-11-04)
  orbitShellOffsetMm: 60, // ⭐⭐⭐ (2026-11-04, Step 2) the shell's offset
  rollFollowMs: ROLL_FOLLOW_MS, // ⭐⭐⭐ (2026-11-18, FO3 S1) 160 ms — the owner's word on the deployed build (`UPRIGHT_PICTURE.md` §0, UD7); 200 before
  freeTurnMaxDeg: FREE_TURN_MAX_DEG, // ⭐⭐⭐ (FO3 S1) 90: the changes under 90° free (R6); ⛔ (2026-11-22, R6 the deletions) its 0 (the shadow) deleted
  uprightFromDeg: UPRIGHT_FROM_DEG, // ⭐ (UD1; the owner 2026-11-19) 15°
  uprightFullDeg: UPRIGHT_FULL_DEG, // ⭐ (UD1; the owner 2026-11-19) 50°
  uprightMaxDegS: UPRIGHT_MAX_DEG_S, // ⭐ (UD6b; the owner 2026-11-20) 520° a second, everywhere (720 on 2026-11-19)
  uprightAlignDegPerMm: UPRIGHT_ALIGN_DEG_PER_MM, // ⭐ (C4) 3° a mm of dx
  uprightHalfHold: 1, // ⭐ (C7) the gizmo still for the whole half turn
  pictureFarTop: 1, // ⭐⭐⭐ (2026-11-22, the owner: *"set the slider default to 1"*) R5 ON by default; 0 = the far top rule of `98ac680` (H2 / H3). ⚠ Its far strokes on `Scene_0bis` pin the gizmo at a pole (`runs_str5/r5_farmix`), not studied. (2026-11-21 night, R3-FIX — the lead: 0, its gates unfinished)
  pictureBandMm: 10, // ⭐⭐⭐ (2026-11-21, `PICTURE_REBUILD.md` §4.2 — R3a) the band: his `tiltBlendMm` figure, 10 mm of approach finger before 0.65 m; ⛔ 40 (the lead, reverted the same day): Scene_1's whole far approach is ≈ 30 mm, the far rest was blended
  pictureBandWayIn: 1, // ⭐⭐⭐⭐ (2026-11-25, his word *"Deploy with all sliders at 1"*: the default 1) ⭐⭐⭐ (2026-11-25, `APPROACH_CAMERA_JITTER.md` §7 D-J2 — A2-a, his answer: the band the way IN's rule only) 0 = `3b7a479`: the band by place on the way out too (two payers of its gap: ≈ 14° off and back)
  pictureHandWhole: 1, // ⭐⭐⭐⭐ (2026-11-25, his word *"Deploy with all sliders at 1"*: the default 1) ⭐⭐⭐ (2026-11-25, `APPROACH_CAMERA_JITTER.md` §7 D-J1 — A1-a, his *"A1-a and A2-a as you recommend"*) 0 = `3b7a479`: the unlatch's hand-over holds the angles only (the look point 35 – 366 mm in one frame)
  followParkOwn: 1, // ⭐⭐⭐⭐ (2026-11-25, his word *"Deploy with all sliders at 1"*: the default 1) ⭐⭐⭐ (2026-11-25, `APPROACH_CAMERA_JITTER.md` §7 D-J4 — A3-p, the lead under his *"proceed as you recommend"*) 0 = `3b7a479`: the follower parked on the camera's heading as its direction's (1.65 – 6.44° off at his latches, paid twice at the unlatch)
  framedLineGlass: 1, // ⭐⭐⭐⭐ (2026-11-25, his word *"Deploy with all sliders at 1"*: the default 1) ⭐⭐⭐ (2026-11-25, `APPROACH_CAMERA_JITTER.md` §4.4 B-a, the lead under his *"proceed as you recommend"*) 0 = `3b7a479`: the framed line the view's under 3 world mm only (at contact the line through residues 50 – 85° off the view: the eye swung 4 – 11° a frame)
  zoneCameraHold: 1, // ⭐⭐⭐ (2026-12-03, his report *"during the piece roll, the isometric view changes. fix it."* — `SCENE_2_REWORK.md` §4.10) 0 = `7bb92c85`
  gizmoLagTravel: 1, // ⭐⭐⭐⭐ (2026-11-25, his word *"Deploy with all sliders at 1"*: the default 1) ⭐⭐⭐ (2026-11-25, `APPROACH_CAMERA_JITTER.md` §4.5 C-a, the lead under his *"proceed as you recommend"*) 0 = `3b7a479`: the ring drawn at the base's whole lag (the approach's slide along the oblique ray drawn as the gizmo's: up to 39.7 mm a frame, the gizmo still)
  followMs: 200, // ⭐ (2026-11-21, the owner tried the slider: *"at 200 ms is better at far out distance … set default to 200ms"*; 120 before) (F2, D-F6) the calm's own 120 ms it replaces — on the RAW target 50 ms (the prototype's D, tuned on the eased one) left 56 frames over 45° offline (`CAMERA_FOLLOWS_GIZMO.md` §13)
  followPoleDeg: 30, // ⭐ (F2) his D-F1: no nearer than 30° to straight above far out
  followTurnMinDeg: 10, // ⭐ (H2) T11's band: under it the spring pays
  followTurnPace: 1, // ⭐ (H2, D-H6 — the owner: *"Your pace + a slider"*) his pace by default; 0 = close in's speed
  followLeashPace: 1, // ⭐⭐⭐ (2026-11-22 evening, D-H24) 0 = `9147bd2e`: the taut leash at the reading's pace
  followJumpAtPlace: 1, // ⭐⭐⭐ (2026-11-22 evening, D-H23 — his *"proceed with the fix and tests without asking me questions"*) 0 = `40b8095`: a far turn with the gizmo held on the share's ramp at his pace
  followTurnAtGizmo: 1, // ⭐⭐⭐ (2026-11-22, D-H20 — his *"If in line with previous rules, proceed with the fix"*) 0 = `4dbd704`: the turn landed past the reading, the spring took it back
  followTurnMaxDegS: 520, // ⭐⭐⭐ (H3, F-2, his clamp) his own realignment pace in the upright builds (`UPRIGHT_LESSONS.md` §3): a half turn 0.35 s
  gizmoEaseMs: 45, // ⭐⭐ (2026-11-04, the owner: *"update the lag the gizmo's position the piece follows to 45ms"*; 62, 55 before, the former GIZMO_TAU_MS 90)
  orbitSpringMs: 30, // ⭐⭐ (2026-11-04) the former boxSmoothMs / 2 for the orbit's spring
  tiltedPole: 1, // ⭐⭐⭐ (2026-11-10, §9.4) the tilted pole on
  tiltRollDegS: 360, // ⭐⭐⭐ (2026-11-10, *"yes"*) …its roll back at most 360°/s (a half turn 0.5 s, a side's 63° 0.18 s) — a guess until a hand sets it
  approachPinchGain: 1, // ⭐⭐⭐ (2026-11-13, the owner: *"build A"* — the pinch is the approach) a guess with a slider: a mm of spread = a mm of the old two-finger dy
  zoneOn: 1, // ⭐⭐⭐ (2026-11-13, POLAR_ZONES.md) the polar zones
  zoneUprightMaxDeg: 30, // ⭐⭐⭐ (D-Z6)
  zoneSpitMinDeg: 60, // ⭐⭐⭐ (D-Z6)
  zoneWholeShare: 0.5, // ⭐⭐⭐ (D-Z5)
  zoneExitMm: 10, // ⭐⭐⭐ (D-Z7) a guess with a slider
  freeFaceSquare: 0, // ⭐⭐⭐ (2026-11-16, step C4) N2, the calm kept, until the owner judges the two on the device
  freeEntryUpright: 1, // ⭐⭐⭐ (2026-11-18, ES; the owner's order of 2026-11-17) the silent entry; 0 to compare with the entry before on the phone
  edgeHoldMm: 8, // ⭐⭐⭐ (2026-11-12, §8, the owner's hysteresis: *"until a certain band is reached in the face beyond"*) ⭐⭐⭐ (2026-11-18, `DY_HOLD_REVERSAL.md` §6) 30 → 8 mm of finger, a true hysteresis: over a ±2.5 mm wobble's 5 mm swing by 3 mm (30 mm far out was 1.3 – 1.8 faces of surface)
  orbitGainFullM: 0.6, // ⭐⭐⭐ (2026-11-12, step 3) a guess with a slider: the automatic tilt's distance (`tiltAutoM`)
  orbitContactMmPerMm: 4, // ⭐⭐⭐ (2026-11-12, step 3; the owner on the device: "set ... to 4 mm" — 1 was the slide's 1 : 1)
  tiltBlendMm: 10, // ⭐⭐⭐ (2026-11-11, the owner: *"set a faster alignment per mm as the one you previously chose required a lot of delta position mm"*) the automatic tilt's blend by the orbit's first 10 mm of finger (30 before) — a guess until a hand sets it
  tiltOutBlendMm: 12, // ⭐⭐⭐ (2026-11-16, step C3) the way out's turn over the approach finger's first 12 mm outward — a guess with a slider
  tiltAutoM: 0.6, // ⭐⭐⭐ (2026-11-10, the owner: *"instead Percent use m for the slider tilted pole automatic within this and set the default to 0.3 m"* → *"correction: set the default at 0.6m"*) the automatic tilt within 0.6 m of the gizmo (off beyond 0.65 m) — 20 % of the far distance before (1.2 m on `Scene_1`), 30 % before that
  facetMergeDeg: 20, // ⭐⭐⭐ (2026-11-04, Step 5, D5) the faces contour: the faces within 20° of a facet's normal are its (MAP_AXIS_DEG's)…
  facetMinShare: 0.25, // …and a facet kept with a quarter of its polygon real face at least
  faceSpanShareH: 0.25, // ⭐⭐⭐ (58d86ff, *"1- ok as recommended"*) a quarter of the orbit's angle shown in the middle of a face
  faceSpanZoneHPct: 25, // ⭐⭐⭐ (58d86ff, *"2- ok as recommended"*) the edge zone a quarter of the run
  faceSpanZoneMinHCm: 3, // …at least 3 cm
  faceSpanShareVOn: 1, // ⭐⭐⭐ (58d86ff, *"3- make a slider to toggle on or off the dy"*) dy's angle compressed too
  faceSpanShareV: 0.25, // …with dx's defaults
  faceSpanZoneVPct: 25,
  faceSpanZoneMinVCm: 3,
  gizmoEdgeMarginMm: 5, // ⭐ (2026-10-28) the face's switch 5 mm past an edge
  sectionLines: 1, // ⭐ (2026-10-28) the sections drawn
  mouthHoldDomain: 2, // ⭐⭐⭐ (2026-11-23, S3 — `ORBIT_SURFACE_MOUTH_HOLD.md` §6, D3) H1 + H2 by default; 0 = `3b7a479`'s hold
  landingDrives: 2, // ⭐⭐⭐ (2026-11-23, S4 — `ORBIT_SURFACE_DRIVE.md` §3.7, D6) the support and the gizmo on P2 by default; 0 = as deployed (`e80a7b0`)
  surfaceL1: 1, // ⭐⭐⭐⭐ (2026-11-25, his look under the cube: no difference at 0 and 1 — *"do what's best for game playability"*: the default 1, the lids, as the rule asks) ⭐⭐⭐ (2026-11-24, S11 — `ORBIT_SURFACE_L1.md` §10) 0 = no fillers (LIVE `19c7f88` – `870078b`); 1 = the fillers in the face map
  landingScene2: 1, // ⭐⭐⭐ (2026-12-01, GM13 G5 D-G5 — the owner asleep, my default for his test: 1; 0 = Scene_2 without P2, as LIVE 393f27d)
  landingNoSink: 1, // ⭐⭐⭐ (2026-12-04, `SCENE_2_REWORK.md` §4.12 D-C2 — my default, his word owed) 1 = Scene_2 only; 0 = as built (02fd5b4f); 2 = Scene_1 too
  landingEngine: 1, // ⭐⭐⭐⭐ (2026-11-25, his look: no difference on the iPhone, 59 fps at 0 and 1 — *"do what is best for game playability"*: the default 1, the cast) ⭐⭐⭐ (2026-11-24, S14 — `ORBIT_SURFACE_LANDING_CAST.md` §6) 0 = the sums (LIVE `19c7f88` – `870078b`); 1 = the cast
  landingReadout: 1, // ⭐⭐⭐ (2026-11-22, S2 — his word *"proceed"* on `ORBIT_SURFACE_READOUT.md` §10: default 1 on this branch, his look needs it) 0 = `3b7a479`: no readout
  orbitTurnCapDegMm: 12.5, // ⭐ (2026-10-19, the owner: *"set the turn governor horizontal face to 12.5"*; first 40) the horizontal face's turn over the top (96°/mm at the shipped gains, view and roll) capped
  orbitTurnCapVerticalDegMm: 12.5, // ⭐ (2026-10-19, the owner: *"same for vertical faces"* — 12.5; first 10) the vertical face's view between rings 2 and 3 (20°/mm at the shipped gains) slowed
  // ⛔ (2026-10-12) the pink highlights' hold / fade (`highlightHoldMs`, `highlightFadeMs`) deleted with the pink face from a part
  // ⭐ prototype, the owner 2026-10-11: *"add a slider to hide the pink gizmo"* — shown by default (*"make the default pink gizmo hidden"*, then *"set the default : pink gizmo shown"*, the same day)
  pinkGizmoVisible: 1,
  // ⭐ the owner's 0.13 (2026-10-15, *"Set non-yellow quad opacity to 0.130"*; was 0.1) — the edges; the fill a quarter (0.0325)
  quadUnlitAlpha: 0.13,
  // ⭐ prototype, the owner 2026-10-12: *"modify the 1st and 4th ring so that the piece can go up to 6 m away from the yellow gizmo"* — it rode
  // the camera's maximum (`cameraRadiusMaxM`, 3 m) → 5 m, then *"revert to the 6m max distance geometry as it was in previous commit: this geometry allows each quad to become yellow during orbit at maximum distance"*
  pieceRadiusMaxM: 6,
  // ⭐ prototype, the owner 2026-10-12: *"Build with the 150ms rest"*
  // ⭐ prototype, the owner 2026-10-07: the way back to the centre orbit, ONE value for the move and the view (*"with 10mm and 60mm merged
  // into one single value"* — *"60 mm"*): finger travel, eased (`returnProgress`); 30 since 2026-10-08 (*"Set way out in 30mm"*)
  cameraPitchOffsetDeg: 2,
  // ⚠ 1500 mm: the boot view's distance under the rule it replaces (box 1.5 m out, camera 3.0 m) — so nothing jumps.
  cameraRadiusOffsetMm: 1250, // ⭐ the owner, 2026-10-01 (was 1500)
  boxGainYaw: 1.65,
  boxGainPitch: 0.5,
  // ⚠ A guess with a slider (0.05–1, step 0.05 — the owner's range).
  lockPlacedPieces: 1,
  // ⚠ About one pointer interval on the tablet (`D86`: 47–68 ms), so a step is covered by the next event.
  boxSmoothMs: 60,
  // ⭐ The owner: *"set camera settle delay after an input to zero"* (⚠ a frame with no pointer event then reads as stopped).
  // ⚠ A guess with a slider: ~0.5 s to arrive (a critically damped spring covers 95 % in ~4.7 τ).
  cameraCatchUpMs: 120,
  // ⭐ The owner, 2026-10-02: *"set the default camera lag to 0"* (was 150 ms, a guess) — no lag; the slider still adds one.
  // ⚠ A guess with a slider (the owner, 2026-10-02: *"build 1-3"*) — the rotation sway's 0.3° is lost against an orbit.
  orbitSwayDeg: 4.5, // ⭐ the owner, 2026-10-03 (was 8; 2 before)
  // ⭐ The owner, 2026-10-02: *"I want the sway to resolve quickly"* — a third of the held piece's 180 ms (a guess, with a slider).
  orbitSwayTauMs: 70, // ⭐ the owner, 2026-10-03 (was 65; 60 before)
  // ⭐ Option 1 (the swing) unless switched; option 2's slide a guess, with a slider.
  orbitSwayKind: 0,
  orbitSlideMm: 5,
  // ⚠ A guess with a slider (the owner, 2026-10-02: *"add a slider for orbit inertia gain"*): ×182 cm³ → τ ≈ 180 ms, a ~1 s coast.
  orbitPieceKind: 0, // ⭐ prototype, the owner 2026-10-04: *"a slider in scene menu to choose between the green piece or the turquoise piece"*
  orbitInertiaGain: 0.15, // ⭐ the owner, 2026-10-02: 1, then 0.45, then 0.15 — τ ≈ 28 ms for the green piece
  // ⭐⭐ 0.054 rad/mm — CHOSEN ON THE DEVICE, 2026-09-14, with the menu slider. That is
  // ~3.1° of yaw per mm, so a full turn of the camera takes ~116 mm of drag.
  // ⚠ It replaces 0.016 (~0.9°/mm), which I had guessed — a hand wants the camera to
  // swing more than THREE TIMES faster. The same story as `gainRotateFree`, which a
  // hand more than doubled: a guessed gain is reliably too slow, and only a slider
  // finds that out.
  gainOrbitYaw: 0.054,
  // ⭐ CHOSEN ON THE DEVICE 2026-09-14. A full bottom-to-top sweep in 50 mm.
  // ⚠ It replaces the 0.01 I guessed (~100 mm per sweep) — DOUBLED by a hand, and the
  // guess had already been flagged on the row as "probably slow" for exactly this
  // reason. THIRD FOR THREE: every gain guessed on this project has been too slow,
  // by ×3.4, ×2.3 and now ×2. ⛔ Stop guessing gains; ship the slider with the rule.
  gainOrbitElevation: 0.02,

  // ⛔ 0.15 m is 15x the camera's 0.01 m near plane. See the field comment.
  cameraRadiusMinM: 0.15,
  cameraRadiusMaxM: 3,


  mateFacingCos: -0.85,
  mateBreakLinear: 0.02,
  mateBreakAngular: 0.35,

  // ⚠ A PLACEHOLDER with a slider — millimetres on the GLASS, converted per frame against the
  // camera distance. ⛔ Not carried over from `snapRadiusFactor`: that was 4L between CENTRES
  // and this is a gap between SURFACES, so the old value would be a number answering the old
  // question. See the field's header.
  // ⛔⛔ **10 mm — THE OWNER, 2026-09-26** (*"set default capture offset to 10 mm"*), after 15 → 4 →
  // 5 → 15 the same day. ⚠ The radius is the SNAP's reach now (`D100`). At the boot camera 10 mm is
  // ~40 mm of world, so NOTHING captures at rest at boot (the tilted pyramid is 53 mm off the plate).
  captureOffsetMm: 10,
  // ⚠ A guess, with a slider — a magnet's pull is a feel only a hand can judge.
  snapMs: 60,
  // ⚠ Arbitrary, and that is the point: any fixed value gives three arbitrary poses. Changed
  // by the URL when a different scene is wanted.
  sceneSeed: 20260917,
  // ⭐ `D144`, the owner, 2026-09-28: *"Default screen boot = scene_1 for the moment."* — `Scene_1`, the
  // painting, is the level being built; `?sceneIndex=0` still boots the workbench.
  sceneIndex: 1,
};

/**
 * ⭐⭐ EVERY CONSISTENCY RULE BETWEEN TUNABLES, IN ONE PLACE.
 *
 * ⛔ A config can be individually plausible and jointly impossible, and when it is,
 * the threshold that cannot bind simply does nothing while `IN5` goes off and
 * measures it. `METHOD`: a guard that turns a broken state into silence is worse
 * than a failure. Each rule here depends on TWO numbers, which is exactly why no
 * single-value vector catches it.
 *
 * Called from `MotionTracker`'s constructor, which every `Recognizer` builds.
 */
/**
 * How many times the MEASURED pointer noise the settle-excursion bound must exceed.
 *
 * ⭐ 3, because the bound must hold for EVERY sample across the whole `stillTime`, not on
 * average — and a still finger's radial excursion is distributed, not constant. ⚠ At 1x it
 * is satisfied about half the time per sample, and ~19 consecutive halves is never.
 * ⛔ Measured, not argued: at the old 0.8 mm against a 0.761 mm floor, a finger that had
 * moved did not return to STATIONARY in four seconds of rest.
 */
export const SETTLE_NOISE_MULTIPLE = 3;

export function validateGestureConfig(cfg: GestureConfig): void {
  if (!Number.isInteger(cfg.sceneIndex) || cfg.sceneIndex < 0) {
    throw new Error(`sceneIndex (${cfg.sceneIndex}) must be a whole number ≥ 0 — an index into the scene registry.`);
  }


  if (!Number.isFinite(cfg.snapMs) || cfg.snapMs < 0 || cfg.snapMs > 400) {
    throw new Error(
      `snapMs (${cfg.snapMs}) must be between 0 and 400 ms: it is how long the FollowerFace ` +
        "centre takes to reach the PioneerFaceCursor once the snap fires.",
    );
  }

  // ⛔ The owner's range, and `grabbedCursor` clamps to it as well — a validator catches a URL typo
  // at boot instead of letting it ship as a silently different reach.
  if (!Number.isFinite(cfg.collisionSkinMm) || cfg.collisionSkinMm <= 0 || cfg.collisionSkinMm > 5) {
    throw new Error(
      `collisionSkinMm (${cfg.collisionSkinMm}) must be in (0, 5] mm: it is how far a body may sink ` +
        "into another (D136), and the path check's substep — at 0 nothing could be lined up into a slot.",
    );
  }

  if (!(cfg.pieceGapMm > 0 && cfg.pieceGapMm <= 20)) {
    throw new Error(`pieceGapMm (${cfg.pieceGapMm}) must be in (0, 20] mm: at 0 the orbited piece's clearance rule has no margin (COLLISION.md §12).`);
  }
  if (!(cfg.orbitDeadbandMm >= SETTLE_NOISE_MULTIPLE * cfg.pointerNoiseMm && cfg.orbitDeadbandMm <= 8)) {
    throw new Error(
      `orbitDeadbandMm (${cfg.orbitDeadbandMm}) must be in [${(SETTLE_NOISE_MULTIPLE * cfg.pointerNoiseMm).toFixed(2)}, 8] mm: under 3× the measured pointer noise a resting finger's wobble leaks through.`,
    );
  }
  if (!(cfg.topRollBandDeg >= 2 && cfg.topRollBandDeg <= 60)) throw new Error(`topRollBandDeg (${cfg.topRollBandDeg}) must be in [2, 60]°.`);
  if (!(cfg.pieceZoneMarginMm >= 0 && cfg.pieceZoneMarginMm <= 30)) throw new Error(`pieceZoneMarginMm (${cfg.pieceZoneMarginMm}) must be in [0, 30] mm.`);
  if (!(cfg.pieceZoneMinMm >= 4 && cfg.pieceZoneMinMm <= 30)) throw new Error(`pieceZoneMinMm (${cfg.pieceZoneMinMm}) must be in [4, 30] mm.`);
  if (!(cfg.pieceZoneCapShare >= 0.1 && cfg.pieceZoneCapShare <= 0.5)) throw new Error(`pieceZoneCapShare (${cfg.pieceZoneCapShare}) must be in [0.1, 0.5].`);
  if (!(cfg.pieceTurnGainX >= 0.05 && cfg.pieceTurnGainX <= 5)) throw new Error(`pieceTurnGainX (${cfg.pieceTurnGainX}) must be in [0.05, 5].`);
  if (!(cfg.pieceTurnGainY >= 0.05 && cfg.pieceTurnGainY <= 5)) throw new Error(`pieceTurnGainY (${cfg.pieceTurnGainY}) must be in [0.05, 5].`);
  if (!(cfg.pieceRollGain >= 0.1 && cfg.pieceRollGain <= 10)) throw new Error(`pieceRollGain (${cfg.pieceRollGain}) must be in [0.1, 10].`);
  if (!(cfg.pieceRollDegPerMm >= 0.2 && cfg.pieceRollDegPerMm <= 10)) throw new Error(`pieceRollDegPerMm (${cfg.pieceRollDegPerMm}) must be in [0.2, 10] °/mm.`);
  if (!(cfg.pieceTurnLitHysteresisDeg >= 0 && cfg.pieceTurnLitHysteresisDeg <= 15)) throw new Error(`pieceTurnLitHysteresisDeg (${cfg.pieceTurnLitHysteresisDeg}) must be in [0, 15]°.`);
  if (cfg.orbitMode !== 0 && cfg.orbitMode !== 1) throw new Error(`orbitMode (${cfg.orbitMode}) must be 0 or 1.`);
  if (!(cfg.assemblyLockDistM >= 0.05 && cfg.assemblyLockDistM <= 2)) throw new Error(`assemblyLockDistM (${cfg.assemblyLockDistM}) must be in [0.05, 2] m.`);
  if (!(cfg.orbitShellOffsetMm >= 5 && cfg.orbitShellOffsetMm <= 300)) throw new Error(`orbitShellOffsetMm (${cfg.orbitShellOffsetMm}) must be in [5, 300] mm.`);
  for (const k of ["gizmoEaseMs", "orbitSpringMs"] as const) if (!(cfg[k] >= 0 && cfg[k] <= 500)) throw new Error(`${k} (${cfg[k]}) must be in [0, 500] ms.`);
  if (cfg.tiltedPole !== 0 && cfg.tiltedPole !== 1) throw new Error(`tiltedPole (${cfg.tiltedPole}) must be 0 or 1.`);
  if (!(cfg.tiltRollDegS >= 0 && cfg.tiltRollDegS <= 1440)) throw new Error(`tiltRollDegS (${cfg.tiltRollDegS}) must be in [0, 1440] °/s.`);
  if (!(cfg.tiltAutoM >= 0 && cfg.tiltAutoM <= 6)) throw new Error(`tiltAutoM (${cfg.tiltAutoM}) must be in [0, 6] m.`);
  if (!(cfg.tiltBlendMm >= 0 && cfg.tiltBlendMm <= 200)) throw new Error(`tiltBlendMm (${cfg.tiltBlendMm}) must be in [0, 200] mm.`);
  if (!(cfg.tiltOutBlendMm >= 0 && cfg.tiltOutBlendMm <= 60)) throw new Error(`tiltOutBlendMm (${cfg.tiltOutBlendMm}) must be in [0, 60] mm.`);
  if (cfg.zoneOn !== 0 && cfg.zoneOn !== 1) throw new Error(`zoneOn (${cfg.zoneOn}) must be 0 or 1.`);
  if (!(cfg.zoneUprightMaxDeg >= 0 && cfg.zoneUprightMaxDeg <= cfg.zoneSpitMinDeg && cfg.zoneSpitMinDeg <= 90)) throw new Error(`zoneUprightMaxDeg (${cfg.zoneUprightMaxDeg}) ≤ zoneSpitMinDeg (${cfg.zoneSpitMinDeg}) ≤ 90 deg.`);
  if (!(cfg.zoneWholeShare >= 0 && cfg.zoneWholeShare <= 1.01)) throw new Error(`zoneWholeShare (${cfg.zoneWholeShare}) must be in [0, 1.01].`);
  if (!(cfg.zoneExitMm >= 0 && cfg.zoneExitMm <= 200)) throw new Error(`zoneExitMm (${cfg.zoneExitMm}) must be in [0, 200] mm.`);
  if (cfg.freeFaceSquare !== 0 && cfg.freeFaceSquare !== 1) throw new Error(`freeFaceSquare (${cfg.freeFaceSquare}) must be 0 or 1.`);
  if (!(cfg.rollFollowMs >= 60 && cfg.rollFollowMs <= 600)) throw new Error(`rollFollowMs (${cfg.rollFollowMs}) must be in [60, 600] ms.`);
  if (!(cfg.freeTurnMaxDeg > 0 && cfg.freeTurnMaxDeg <= 90)) throw new Error(`freeTurnMaxDeg (${cfg.freeTurnMaxDeg}) must be in (0, 90] deg.`);
  if (!(cfg.uprightFromDeg >= 0 && cfg.uprightFromDeg <= 45)) throw new Error(`uprightFromDeg (${cfg.uprightFromDeg}) must be in [0, 45] deg.`);
  if (!(cfg.uprightFullDeg >= 0 && cfg.uprightFullDeg <= 60)) throw new Error(`uprightFullDeg (${cfg.uprightFullDeg}) must be in [0, 60] deg (at or under \`uprightFromDeg\`: a step there).`);
  if (!(cfg.uprightMaxDegS >= 0 && cfg.uprightMaxDegS <= 2880)) throw new Error(`uprightMaxDegS (${cfg.uprightMaxDegS}) must be in [0, 2880] deg a second.`);
  if (!(cfg.uprightAlignDegPerMm >= 0 && cfg.uprightAlignDegPerMm <= 20)) throw new Error(`uprightAlignDegPerMm (${cfg.uprightAlignDegPerMm}) must be in [0, 20] deg a mm.`);
  if (cfg.uprightHalfHold !== 0 && cfg.uprightHalfHold !== 1) throw new Error(`uprightHalfHold (${cfg.uprightHalfHold}) must be 0 or 1.`);
  if (cfg.pictureFarTop !== 0 && cfg.pictureFarTop !== 1) throw new Error(`pictureFarTop (${cfg.pictureFarTop}) must be 0 or 1.`);
  if (!(cfg.pictureBandMm >= 0 && cfg.pictureBandMm <= 100)) throw new Error(`pictureBandMm (${cfg.pictureBandMm}) must be in [0, 100] mm.`);
  if (cfg.pictureBandWayIn !== 0 && cfg.pictureBandWayIn !== 1) throw new Error(`pictureBandWayIn (${cfg.pictureBandWayIn}) must be 0 or 1.`);
  if (cfg.pictureHandWhole !== 0 && cfg.pictureHandWhole !== 1) throw new Error(`pictureHandWhole (${cfg.pictureHandWhole}) must be 0 or 1.`);
  if (cfg.followParkOwn !== 0 && cfg.followParkOwn !== 1) throw new Error(`followParkOwn (${cfg.followParkOwn}) must be 0 or 1.`);
  if (cfg.framedLineGlass !== 0 && cfg.framedLineGlass !== 1) throw new Error(`framedLineGlass (${cfg.framedLineGlass}) must be 0 or 1.`);
  if (cfg.gizmoLagTravel !== 0 && cfg.gizmoLagTravel !== 1) throw new Error(`gizmoLagTravel (${cfg.gizmoLagTravel}) must be 0 or 1.`);
  if (cfg.zoneCameraHold !== 0 && cfg.zoneCameraHold !== 1) throw new Error(`zoneCameraHold (${cfg.zoneCameraHold}) must be 0 or 1.`);
  if (!(cfg.followMs >= 0 && cfg.followMs <= 500)) throw new Error(`followMs (${cfg.followMs}) must be in [0, 500] ms.`);
  if (!(cfg.followPoleDeg >= 0 && cfg.followPoleDeg <= 60)) throw new Error(`followPoleDeg (${cfg.followPoleDeg}) must be in [0, 60] deg.`);
  if (!(cfg.followTurnMinDeg >= 0 && cfg.followTurnMinDeg <= 90)) throw new Error(`followTurnMinDeg (${cfg.followTurnMinDeg}) must be in [0, 90] deg.`);
  if (!(cfg.followTurnPace >= 0 && cfg.followTurnPace <= 1)) throw new Error(`followTurnPace (${cfg.followTurnPace}) must be in [0, 1].`);
  if (cfg.followTurnAtGizmo !== 0 && cfg.followTurnAtGizmo !== 1) throw new Error(`followTurnAtGizmo (${cfg.followTurnAtGizmo}) must be 0 or 1.`);
  if (cfg.followJumpAtPlace !== 0 && cfg.followJumpAtPlace !== 1) throw new Error(`followJumpAtPlace (${cfg.followJumpAtPlace}) must be 0 or 1.`);
  if (cfg.followLeashPace !== 0 && cfg.followLeashPace !== 1) throw new Error(`followLeashPace (${cfg.followLeashPace}) must be 0 or 1.`);
  if (!(cfg.followTurnMaxDegS >= 0 && cfg.followTurnMaxDegS <= 2000)) throw new Error(`followTurnMaxDegS (${cfg.followTurnMaxDegS}) must be in [0, 2000] deg/s.`);
  if (cfg.freeEntryUpright !== 0 && cfg.freeEntryUpright !== 1) throw new Error(`freeEntryUpright (${cfg.freeEntryUpright}) must be 0 or 1.`);
  if (!(cfg.edgeHoldMm >= 0 && cfg.edgeHoldMm <= 200)) throw new Error(`edgeHoldMm (${cfg.edgeHoldMm}) must be in [0, 200] mm.`);
  if (!(cfg.approachPinchGain > 0 && cfg.approachPinchGain <= 10)) throw new Error(`approachPinchGain (${cfg.approachPinchGain}) must be in (0, 10].`);
  if (!(cfg.orbitGainFullM > 0 && cfg.orbitGainFullM <= 6)) throw new Error(`orbitGainFullM (${cfg.orbitGainFullM}) must be in (0, 6] m.`);
  if (!(cfg.orbitContactMmPerMm > 0 && cfg.orbitContactMmPerMm <= 50)) throw new Error(`orbitContactMmPerMm (${cfg.orbitContactMmPerMm}) must be in (0, 50] mm/mm.`);
  if (!(cfg.facetMergeDeg >= 1 && cfg.facetMergeDeg <= 44)) throw new Error(`facetMergeDeg (${cfg.facetMergeDeg}) must be in [1, 44] °.`);
  if (!(cfg.facetMinShare >= 0 && cfg.facetMinShare <= 1)) throw new Error(`facetMinShare (${cfg.facetMinShare}) must be in [0, 1].`);
  for (const k of ["faceSpanShareH", "faceSpanShareV"] as const) if (!(cfg[k] >= 0 && cfg[k] <= 1)) throw new Error(`${k} (${cfg[k]}) must be in [0, 1].`);
  for (const k of ["faceSpanZoneHPct", "faceSpanZoneVPct"] as const) if (!(cfg[k] >= 0 && cfg[k] <= 50)) throw new Error(`${k} (${cfg[k]}) must be in [0, 50] %.`);
  for (const k of ["faceSpanZoneMinHCm", "faceSpanZoneMinVCm"] as const) if (!(cfg[k] >= 0 && cfg[k] <= 30)) throw new Error(`${k} (${cfg[k]}) must be in [0, 30] cm.`);
  if (cfg.faceSpanShareVOn !== 0 && cfg.faceSpanShareVOn !== 1) throw new Error(`faceSpanShareVOn (${cfg.faceSpanShareVOn}) must be 0 or 1.`);
  if (cfg.sectionLines !== 0 && cfg.sectionLines !== 1) throw new Error(`sectionLines (${cfg.sectionLines}) must be 0 or 1.`);
  if (cfg.landingReadout !== 0 && cfg.landingReadout !== 1) throw new Error(`landingReadout (${cfg.landingReadout}) must be 0 or 1.`);
  if (cfg.mouthHoldDomain !== 0 && cfg.mouthHoldDomain !== 1 && cfg.mouthHoldDomain !== 2) throw new Error(`mouthHoldDomain (${cfg.mouthHoldDomain}) must be 0, 1 or 2.`);
  if (cfg.landingDrives !== 0 && cfg.landingDrives !== 1 && cfg.landingDrives !== 2) throw new Error(`landingDrives (${cfg.landingDrives}) must be 0, 1 or 2.`);
  if (cfg.surfaceL1 !== 0 && cfg.surfaceL1 !== 1) throw new Error(`surfaceL1 (${cfg.surfaceL1}) must be 0 or 1.`);
  if (cfg.landingEngine !== 0 && cfg.landingEngine !== 1) throw new Error(`landingEngine (${cfg.landingEngine}) must be 0 or 1.`);
  if (cfg.landingScene2 !== 0 && cfg.landingScene2 !== 1) throw new Error(`landingScene2 (${cfg.landingScene2}) must be 0 or 1.`);
  if (cfg.landingNoSink !== 0 && cfg.landingNoSink !== 1 && cfg.landingNoSink !== 2) throw new Error(`landingNoSink (${cfg.landingNoSink}) must be 0, 1 or 2.`);
  if (!(cfg.gizmoEdgeMarginMm >= 0 && cfg.gizmoEdgeMarginMm <= 20)) throw new Error(`gizmoEdgeMarginMm (${cfg.gizmoEdgeMarginMm}) must be in [0, 20] mm.`);
  if (!(cfg.orbitTurnCapDegMm >= 5 && cfg.orbitTurnCapDegMm <= 300)) throw new Error(`orbitTurnCapDegMm (${cfg.orbitTurnCapDegMm}) must be in [5, 300]°/mm.`);
  if (!(cfg.orbitTurnCapVerticalDegMm >= 5 && cfg.orbitTurnCapVerticalDegMm <= 300)) throw new Error(`orbitTurnCapVerticalDegMm (${cfg.orbitTurnCapVerticalDegMm}) must be in [5, 300]°/mm.`);
  if (!(cfg.orbitGoalMm > 0 && cfg.orbitGoalMm <= 50)) throw new Error(`orbitGoalMm (${cfg.orbitGoalMm}) must be in (0, 50] mm.`);
  if (!(cfg.contactBandMm >= 1.5 && cfg.contactBandMm <= 100)) throw new Error(`contactBandMm (${cfg.contactBandMm}) must be in [1.5, 100] mm: under 1.5 mm nothing short of contact would light.`);
  if (!(cfg.quadUnlitAlpha >= 0 && cfg.quadUnlitAlpha <= 1)) throw new Error(`quadUnlitAlpha (${cfg.quadUnlitAlpha}) must be in [0, 1].`);
  if (!(cfg.orbitGoalDeg > 0 && cfg.orbitGoalDeg <= 30)) throw new Error(`orbitGoalDeg (${cfg.orbitGoalDeg}) must be in (0, 30]°.`);
  if (!(cfg.orbitBandRestMs >= 0 && cfg.orbitBandRestMs <= 3000)) {
    throw new Error(`orbitBandRestMs (${cfg.orbitBandRestMs}) must be in [0, 3000] ms: the pause that re-arms the orbit drag's band.`);
  }
  if (!(Number.isInteger(cfg.pieceSolverQueries) && cfg.pieceSolverQueries >= 4 && cfg.pieceSolverQueries <= 400)) {
    throw new Error(`pieceSolverQueries (${cfg.pieceSolverQueries}) must be an integer in [4, 400]: the orbit solver's work cap per frame.`);
  }

  if (!(cfg.highlightLiftMm > 0 && cfg.highlightLiftMm <= 5)) {
    throw new Error(
      `highlightLiftMm (${cfg.highlightLiftMm}) must be in (0, 5] mm: at 0 a highlight z-fights the face it marks.`,
    );
  }

  if (!(cfg.faceHighlightAlpha >= 0 && cfg.faceHighlightAlpha <= 1)) {
    throw new Error(
      `faceHighlightAlpha (${cfg.faceHighlightAlpha}) must be in [0, 1]: it is an OPACITY — 0 hides the fill, 1 is solid.`,
    );
  }

  if (!(cfg.boxSmoothMs >= 0 && cfg.boxSmoothMs <= 1000)) {
    throw new Error(`boxSmoothMs (${cfg.boxSmoothMs}) must be in [0, 1000] ms.`);
  }
  if (!(Math.abs(cfg.cameraYawOffsetDeg) <= 90) || !(Math.abs(cfg.cameraPitchOffsetDeg) <= 60)) {
    throw new Error(`cameraYawOffsetDeg / cameraPitchOffsetDeg (${cfg.cameraYawOffsetDeg} / ${cfg.cameraPitchOffsetDeg}) must be within ±90° / ±60°.`);
  }
  if (!(cfg.cameraRadiusOffsetMm >= 100 && cfg.cameraRadiusOffsetMm <= 2000)) {
    throw new Error(`cameraRadiusOffsetMm (${cfg.cameraRadiusOffsetMm}) must be in [100, 2000] mm.`);
  }
  if (!(cfg.boxGainYaw > 0 && cfg.boxGainYaw <= 4) || !(cfg.boxGainPitch > 0 && cfg.boxGainPitch <= 4)) {
    throw new Error(`boxGainYaw / boxGainPitch (${cfg.boxGainYaw} / ${cfg.boxGainPitch}) must be in (0, 4].`);
  }
  if (!(cfg.lockPlacedPieces === 0 || cfg.lockPlacedPieces === 1)) {
    throw new Error(`lockPlacedPieces (${cfg.lockPlacedPieces}) must be 0 or 1.`);
  }
  if (cfg.orbitPieceKind !== 0 && cfg.orbitPieceKind !== 1) {
    throw new Error(`orbitPieceKind (${cfg.orbitPieceKind}) must be 0 (green) or 1 (turquoise).`);
  }
  if (!(cfg.orbitInertiaGain >= 0 && cfg.orbitInertiaGain <= 50)) {
    throw new Error(`orbitInertiaGain (${cfg.orbitInertiaGain}) must be in [0, 50] ms/cm³.`);
  }
  if (!(cfg.orbitSwayKind === 0 || cfg.orbitSwayKind === 1 || cfg.orbitSwayKind === 2)) {
    throw new Error(`orbitSwayKind (${cfg.orbitSwayKind}) must be 0, 1 or 2.`);
  }
  if (!(cfg.orbitSlideMm >= 0 && cfg.orbitSlideMm <= 50)) {
    throw new Error(`orbitSlideMm (${cfg.orbitSlideMm}) must be in [0, 50] mm.`);
  }
  if (!(cfg.orbitSwayTauMs >= 10 && cfg.orbitSwayTauMs <= 1000)) {
    throw new Error(`orbitSwayTauMs (${cfg.orbitSwayTauMs}) must be in [10, 1000] ms.`);
  }
  if (!(cfg.orbitSwayDeg >= 0 && cfg.orbitSwayDeg <= 20)) {
    throw new Error(`orbitSwayDeg (${cfg.orbitSwayDeg}) must be in [0, 20]°.`);
  }
  if (!(cfg.cameraCatchUpMs >= 10 && cfg.cameraCatchUpMs <= 2000)) {
    throw new Error(`cameraCatchUpMs (${cfg.cameraCatchUpMs}) must be in [10, 2000] ms.`);
  }
  if (!(cfg.ungrabbedGoalMm > 0 && cfg.ungrabbedGoalMm <= cfg.captureOffsetMm)) {
    throw new Error(`ungrabbedGoalMm (${cfg.ungrabbedGoalMm}) must be in (0, captureOffsetMm]: stricter than a grabbed piece, never 0.`);
  }
  if (!(cfg.ungrabbedGoalDeg > 0 && cfg.ungrabbedGoalDeg <= 45)) {
    throw new Error(`ungrabbedGoalDeg (${cfg.ungrabbedGoalDeg}) must be in (0, 45]°: 0 places nothing.`);
  }
  if (!(cfg.backgroundBluePct >= 0 && cfg.backgroundBluePct <= 95)) {
    throw new Error(`backgroundBluePct (${cfg.backgroundBluePct}) must be in [0, 95] %.`);
  }
  if (!(cfg.demoDurationS >= 10 && cfg.demoDurationS <= 60)) {
    throw new Error(`demoDurationS (${cfg.demoDurationS}) must be in [10, 60] s — the owner's range.`);
  }
  if (cfg.shadowsOn !== 0 && cfg.shadowsOn !== 1 && cfg.shadowsOn !== 2) {
    throw new Error(`shadowsOn (${cfg.shadowsOn}) must be 0 (off), 1 (on) or 2 (auto, D138).`);
  }
  if (!(cfg.autoShadowBudgetMs > 0 && cfg.autoShadowBudgetMs <= 200)) {
    throw new Error(`autoShadowBudgetMs (${cfg.autoShadowBudgetMs}) must be in (0, 200] ms: a median frame time.`);
  }
  if (![0, 1, 2, 3].includes(cfg.modelLayers)) {
    throw new Error(`modelLayers (${cfg.modelLayers}) must be 0 (the look), 1 (+ collision), 2 (+ face proxies) or 3 (all).`);
  }
  if (cfg.aoOn !== 0 && cfg.aoOn !== 1) throw new Error(`aoOn (${cfg.aoOn}) must be 0 (off) or 1 (on).`);
  if (!(Math.abs(cfg.bootCamYawFromDeg) <= 90)) throw new Error(`bootCamYawFromDeg (${cfg.bootCamYawFromDeg}) must be in [−90, 90]°.`);
  if (!(cfg.bootCamFromM >= 0 && cfg.bootCamFromM <= 10)) throw new Error(`bootCamFromM (${cfg.bootCamFromM}) must be in [0, 10] m.`);
  if (cfg.idleOrbitOn !== 0 && cfg.idleOrbitOn !== 1) throw new Error(`idleOrbitOn (${cfg.idleOrbitOn}) must be 0 or 1.`);
  if (!(cfg.idleOrbitAfterS >= 1 && cfg.idleOrbitAfterS <= 600)) throw new Error(`idleOrbitAfterS (${cfg.idleOrbitAfterS}) must be in [1, 600] s.`);
  if (!(cfg.idleOrbitYawDeg >= 0 && cfg.idleOrbitYawDeg <= 15)) throw new Error(`idleOrbitYawDeg (${cfg.idleOrbitYawDeg}) must be in [0, 15]°.`);
  if (!(cfg.idleOrbitPitchDeg >= 0 && cfg.idleOrbitPitchDeg <= 10)) throw new Error(`idleOrbitPitchDeg (${cfg.idleOrbitPitchDeg}) must be in [0, 10]°.`);
  if (!(cfg.idleOrbitPeriodS >= 1 && cfg.idleOrbitPeriodS <= 60)) throw new Error(`idleOrbitPeriodS (${cfg.idleOrbitPeriodS}) must be in [1, 60] s.`);
  if (!(cfg.idleCatchMm > 0 && cfg.idleCatchMm <= 200)) throw new Error(`idleCatchMm (${cfg.idleCatchMm}) must be in (0, 200] mm.`);
  if (!(cfg.idleCatchMs > 0 && cfg.idleCatchMs <= 3000)) throw new Error(`idleCatchMs (${cfg.idleCatchMs}) must be in (0, 3000] ms.`);
  if (cfg.bootAnimOn !== 0 && cfg.bootAnimOn !== 1) throw new Error(`bootAnimOn (${cfg.bootAnimOn}) must be 0 or 1.`);
  for (const k of ["bootPopMs", "bootHoldMinMs", "bootHoldMaxMs", "bootFallMs"] as const)
    if (!(cfg[k] >= 0 && cfg[k] <= 3000)) throw new Error(`${k} (${cfg[k]}) must be in [0, 3000] ms.`);
  if (!(cfg.bootFallMs >= 50)) throw new Error(`bootFallMs (${cfg.bootFallMs}) must be at least 50 ms (it sets gravity).`);
  if (!(cfg.bootReboundPct >= 0 && cfg.bootReboundPct <= 30)) throw new Error(`bootReboundPct (${cfg.bootReboundPct}) must be in [0, 30] %.`);
  if (!(Number.isInteger(cfg.bootTurns) && Math.abs(cfg.bootTurns) <= 3)) throw new Error(`bootTurns (${cfg.bootTurns}) must be a whole number in [−3, 3].`);
  if (cfg.modelStage !== 0 && cfg.modelStage !== 1) throw new Error(`modelStage (${cfg.modelStage}) must be 0 (boot) or 1 (final).`);
  if (!(cfg.envIntensity >= 0 && cfg.envIntensity <= 3)) {
    throw new Error(`envIntensity (${cfg.envIntensity}) must be in [0, 3]: 0 none, 1 as generated.`);
  }
  if (!(cfg.pieceContourAlpha >= 0 && cfg.pieceContourAlpha <= 1)) {
    throw new Error(`pieceContourAlpha (${cfg.pieceContourAlpha}) must be in [0, 1]: it is an opacity.`);
  }



  // ⛔ The owner's slider is 0–45. Past 90° a face pointing the SAME way would snap, which is the
  // reading a mate rejects (rule 4: anti-parallel).
  if (
    !Number.isFinite(cfg.snapConeDeg) ||
    cfg.snapConeDeg < 0 ||
    cfg.snapConeDeg > 45
  ) {
    throw new Error(
      `snapConeDeg (${cfg.snapConeDeg}) must be between 0 and 45 ` +
        "degrees: it is how far from ANTI-PARALLEL the two faces may be and the snap still " +
        "fire, and past 90 the test would admit faces pointing the same way.",
    );
  }

  // ⛔ Below 2 intervals, a single dropped frame reads as a stop — the exact defect the adaptive
  // window replaces. ⭐ The floor is a design bound, not a taste, so the validator holds it.
  if (!(cfg.restGapFactor >= 2) || !Number.isFinite(cfg.restGapFactor)) {
    throw new Error(
      `restGapFactor (${cfg.restGapFactor}) must be a finite number >= 2: it multiplies a ` +
        "pointer's median event interval to decide how much silence means rest, and below two " +
        "intervals one missed dispatch is indistinguishable from a finger stopping.",
    );
  }

  // ⛔⛔⛔ **THE PLAIN RANGES — ADDED BY AUDIT, 2026-09-17.**
  //
  // ⚠⚠ **EVERY RULE BELOW THIS BLOCK IS A *RELATION* BETWEEN TWO TUNABLES**, and that is
  // exactly how the gap survived: the validator was written to catch the subtle
  // configurations (a deadband under the noise floor, rings that fold, a lift window wider
  // than the buffer) and never asked whether a duration was a duration at all. ⭐ So
  // `?tapMaxDuration=-1` passed every check in this function and made **every tap a HOLD**,
  // which makes `D28`'s mode toggle unreachable — the whole input model, disabled by one URL
  // parameter, with a green suite and nothing on the glass.
  //
  // ⛔⛔ **AND `pointerNoiseMm` IS THE LOAD-BEARING ONE.** Three rules here are MULTIPLES of
  // it, so `pointerNoiseMm=0` does not merely set a number to zero — it silently satisfies
  // `motionDeadbandMm ≥ 3×0`, disabling a guard that exists to
  // protect the user's work from jitter. ⭐ `METHOD`: *a threshold defined as a multiple of a
  // measurement inherits that measurement's failure modes* — including zero.
  const positiveMs: ReadonlyArray<readonly [string, number]> = [
    ["tapMaxDuration", cfg.tapMaxDuration],
    ["flickWindow", cfg.flickWindow],
    ["flickLiftWindow", cfg.flickLiftWindow],
  ];
  for (const [name, ms] of positiveMs) {
    if (!(ms > 0)) {
      throw new Error(
        `${name} (${ms} ms) must be POSITIVE: a window of zero or less can never contain a ` +
          "sample, so the gesture it measures becomes unrecognisable rather than strict.",
      );
    }
  }
  const nonNegativeMs: ReadonlyArray<readonly [string, number]> = [
    ["doubleTapWindow", cfg.doubleTapWindow],
    ["restConfirmMs", cfg.restConfirmMs],
  ];
  for (const [name, ms] of nonNegativeMs) {
    if (!(ms >= 0)) {
      throw new Error(
        `${name} (${ms} ms) cannot be NEGATIVE: a duration below zero compares as already ` +
          "elapsed, so the rule it gates fires on the first sample it ever sees.",
      );
    }
  }
  if (!(cfg.pointerNoiseMm > 0)) {
    throw new Error(
      `pointerNoiseMm (${cfg.pointerNoiseMm} mm) must be POSITIVE — it is a MEASURED floor ` +
        "(0.761 mm on the reference tablet, 2026-09-14) and three rules in this validator are " +
        "multiples of it. At zero they all pass trivially, so one URL parameter would disable " +
        "the unsnap leg's noise guard and the deadband's floor at the same time.",
    );
  }
  if (!(cfg.motionDeadbandMm > 0)) {
    throw new Error(
      `motionDeadbandMm (${cfg.motionDeadbandMm} mm) must be POSITIVE: at zero every rule ` +
        "reads raw pointer noise, which is the defect §1.1 exists to prevent.",
    );
  }


  // ⭐⭐ THE OTHER SIDE OF THE SANDWICH, ADDED BY A10. A bound the noise cannot fit
  // inside is a bound a RESTING FINGER can never satisfy, so STATIONARY becomes
  // unreachable once anything has moved. ⛔ Nothing shipped before A10 depended on
  // re-entering STATIONARY, so eight device passes never showed it — and A10's depth
  // gate depends on nothing else.
  // ⚠ The multiple is 3 because the bound must hold for EVERY sample across the whole
  // `stillTime` (~19 of them at 8 ms), not on average: 1x the RMS floor is satisfied
  // about half the time, and half^19 is never.
  const settleFloorMm = SETTLE_NOISE_MULTIPLE * cfg.pointerNoiseMm;
  if (cfg.motionDeadbandMm < settleFloorMm) {
    throw new Error(
      `motionDeadbandMm (${cfg.motionDeadbandMm} mm) is below ${SETTLE_NOISE_MULTIPLE}x the ` +
        `measured pointerNoiseMm (${cfg.pointerNoiseMm} mm = ${settleFloorMm.toFixed(2)} mm), ` +
        `so a finger AT REST cannot stay inside it and STATIONARY is unreachable. ` +
        `Raise motionDeadbandMm.`,
    );
  }

  // ⛔⛔ THE RINGS MUST CLIMB. If the heights do not increase bottom → middle → top
  // the surface folds back through itself, and the elevation parameter stops meaning
  // "how high the camera is" — it would move the camera DOWN over part of its range,
  // which no amount of gain tuning can fix because the geometry is wrong.
  if (cfg.orbitLowerRingOn !== 0 && cfg.orbitLowerRingOn !== 1) {
    throw new Error(`orbitLowerRingOn (${cfg.orbitLowerRingOn}) must be 0 or 1.`);
  }
  // ⭐ With the fourth ring on, it must sit BETWEEN the bottom and the middle too.
  if (
    cfg.orbitLowerRingOn === 1 &&
    !(cfg.orbitBottomHeightM < cfg.orbitLowerHeightM && cfg.orbitLowerHeightM < cfg.orbitMiddleHeightM)
  ) {
    throw new Error(
      `orbit ring heights must increase bottom → lower → middle → top, got ` +
        `${cfg.orbitBottomHeightM} / ${cfg.orbitLowerHeightM} / ${cfg.orbitMiddleHeightM} / ${cfg.orbitTopHeightM} m: ` +
        "the orbit surface would fold back through itself.",
    );
  }
  if (!(
    cfg.orbitBottomHeightM < cfg.orbitMiddleHeightM &&
    cfg.orbitMiddleHeightM < cfg.orbitTopHeightM
  )) {
    throw new Error(
      `orbit ring heights must increase bottom → middle → top, got ` +
        `${cfg.orbitBottomHeightM} / ${cfg.orbitMiddleHeightM} / ${cfg.orbitTopHeightM} m: ` +
        "the orbit surface would fold back through itself.",
    );
  }
  // ⛔⛔ THE OWNER'S "TWO TRANSITIONS" RULE, ENFORCED. Reported by finger on
  // 2026-09-14: *"there are only three rigs and therefore two transitions"* — and a
  // ring set can still produce three, if its radius humps while its height climbs.
  // ⭐ Checked here so the TUNING MENU can explain a refusal, instead of leaving the
  // artefact to be rediscovered on the glass. See orbit.ts.
  // ⚠ Deferred import: `orbit.ts` imports only the TYPE from this file, so there is
  // no runtime cycle.
  const turns = distanceTurningPoints(cfg);
  if (turns > 1) {
    throw new Error(
      `these rings make the camera distance change direction ${turns} times; three ` +
        "rings allow only two transitions, so it would swing in and out again on one " +
        "sweep. Try a radius that does not hump while the height climbs.",
    );
  }

  // ⛔⛔⛔ **A RING RADIUS MUST BE POSITIVE, AND THE OLD RULE SAID `>= 0`** — audit, 2026-09-17.
  //
  // ⚠⚠ **TWO COMPONENTS ASSERTED OPPOSITE INVARIANTS ABOUT THE SAME CONFIGURATION.** This
  // rule admitted a radius of zero, and `tests/orbit.test.ts` pinned that as deliberate:
  // *"ACCEPTS a top radius of zero — directly overhead is a legal orbit."* ⛔ Meanwhile
  // `render/scene.ts`'s `requireGestureFrame` THROWS when the view runs along gravity, with
  // the comment *"the orbit surface is supposed to make this unreachable — see A7."*
  // ⭐⭐ Both were reasonable in isolation and they cannot both be true: `?orbitTopRadiusM=0`
  // plus a drag to the top ring puts the camera exactly overhead, `gravityFrame` returns
  // `null`, and **every press throws** — one of two components had to yield.
  // ⭐ The FRAME wins, because the degeneracy is real: directly overhead, the view axis is the
  // world vertical, the roll axis *"flattened onto the ground"* is the zero vector, and there
  // is no horizontal heading to call depth. No gain can repair a basis that does not exist.
  // ⚠ So the surface is kept away from the pole instead, which is what `A7` already claimed. ⛔ (2026-11-04, the audit) `gravity_frame.ts` is deleted
  // (nothing read it since the parts' moves went, `5515502`); the rule stays — a camera straight overhead has no heading either.
  for (const [name, r] of [
    ["orbitBottomRadiusM", cfg.orbitBottomRadiusM],
    ["orbitMiddleRadiusM", cfg.orbitMiddleRadiusM],
    ["orbitLowerRadiusM", cfg.orbitLowerRingOn === 1 ? cfg.orbitLowerRadiusM : 1],
    ["orbitTopRadiusM", cfg.orbitTopRadiusM],
  ] as const) {
    if (!(r > 0)) {
      throw new Error(
        `${name} (${r} m) must be POSITIVE: a ring of radius zero sits on the vertical axis ` +
          "through the target, where the camera looks exactly along gravity. There the " +
          "camera has no horizontal heading (no up to roll about) — see A7.",
      );
    }
  }
  if (cfg.cameraRadiusMinM >= cfg.cameraRadiusMaxM) {
    throw new Error(
      `cameraRadiusMinM (${cfg.cameraRadiusMinM} m) must be below cameraRadiusMaxM ` +
        `(${cfg.cameraRadiusMaxM} m), or the zoom has no range to work in.`,
    );
  }
  // ⛔⛔ See `cameraRadiusMinM`: a radius at or inside the near plane renders a black
  // page with no error at all, which is the single most expensive failure this
  // project has already had. The near plane is 0.01 m in `render/scene.ts`.
  if (cfg.cameraRadiusMinM < 10 * CAMERA_NEAR_PLANE_M) {
    throw new Error(
      `cameraRadiusMinM (${cfg.cameraRadiusMinM} m) is too close to the camera near ` +
        `plane (${CAMERA_NEAR_PLANE_M} m): zooming in would clip the scene away and ` +
        "render a black page with no error. Keep at least 10x the near plane.",
    );
  }
  // ⚠ RESTORED 2026-09-16: this rule has nothing to do with roll and was removed by
  // accident — the sweep that deleted the roll validator matched on the COMMENT above it,
  // which mentioned `rollStepDistance`. ⛔ A bulk deletion keyed on prose deletes prose's
  // neighbours; the vector `a lift window wider than the motion buffer is rejected loudly`
  // is what caught it, one run later.
  if (cfg.flickLiftWindow > cfg.flickWindow) {
    throw new Error(
      `flickLiftWindow (${cfg.flickLiftWindow} ms) exceeds flickWindow ` +
        `(${cfg.flickWindow} ms): the lift-speed window would read samples the ` +
        "motion buffer has already discarded.",
    );
  }
  if (!(cfg.captureOffsetMm > 0)) {
    throw new Error(
      `captureOffsetMm (${cfg.captureOffsetMm}) is not positive: a zero or negative capture ` +
        "offset makes every gap test fail, so no pair could ever be highlighted and the whole " +
        "mechanism would be silently unreachable with nothing on the glass to say why.",
    );
  }

  // ⛔⛔ THE SAGITTA CRITERION WAS DELETED HERE, 2026-09-16, WITH THE GESTURE IT GUARDED.
  //
  // ⭐ It was the one rule in this validator derived from physics rather than chosen: a
  // chord of length L across a circle of radius R bows by L²/(8R), and that bow IS the
  // curvature signal — if it does not clear the pointer's own noise, the measured radius is
  // noise. ⚠ It guarded the CIRCULAR roll's fit, and `A12` retired that gesture; the owner
  // then asked for the roll to be cleaned out of every fork, so the detector, its six
  // tunables and this check went together.
  //
  // ⭐⭐ ITS HISTORY IS WORTH MORE THAN THE RULE, and it is kept in
  // `Claude/10_INPUT_TOUCH/INDEX.md` and `queue_notes/IN5.md`: the check itself carried
  // mistake shape 2 for eight device passes — it read `rollStepDistance² / (8 ×
  // rollRadiusMax)`, a span the product never used at the radius where it never binds, and
  // had the binding radius backwards. ⛔ It surfaced only when `pointerNoiseMm` was finally
  // MEASURED (0.15 → 0.761) and the check rejected a configuration seven device passes had
  // accepted. ⭐ `METHOD`: when the device and the metric disagree, suspect the metric.
}
