/**
 * THE CAMERA RIG — the orbit, the centre blend, the reset, the gesture frames (⛔ 2026-11-13 the zoom deleted). ⛔ The rules are `input/orbit.ts`'s and `input/camera_reset.ts`'s.
 *
 * ⭐ Split out of `scene.ts` on 2026-09-26 (the owner: *"make everything as much modular as
 * possible"*). Every function takes the scene's `st: SceneState` first.
 */
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { clampCameraRadiusM } from "../input";
import { type Vec3 } from "../core/vec";
import { blendRig, horizontalShare, rigPlace, rigTurnFor, snapToGravity, type RigCameraFrame, type RigParams } from "../input/orbit_rig";
import { pauseEndNearer, pauseUnderWay } from "../input/top_pause";
import { assemblyCameraFrame, assemblyOn, placeOffset } from "./assembly_wiring";
import { cameraFrameHeld } from "../input/camera_frame";
import type { CameraAngleOffset, OrbitAt } from "../input/follow_camera";
import { type SceneState } from "./scene_state";

/** ⭐⭐⭐ (2026-10-16) the rig's turn NOW — the old and the new BLENDED at the gizmo's share (`blendRig`): the piece and the camera read this one. */
export function rigNow(st: SceneState): RigParams {
  return blendRig(st.rigFrom, st.rigTo, st.rigShare);
}

/** ⭐⭐⭐ (2026-10-16) THE PIECE'S RING PLACE now (from the gizmo): the turned curve swung round the gizmo's vertical (`rigPlace`), on the turn now. */
export function ringPlaceNow(st: SceneState, yaw: number, v: number, zoom: number): Vec3 {
  // ⭐⭐⭐ (2026-10-28) the orbit around the assembly: the piece on its ray from its gizmo (`placeOffset`)
  if (assemblyOn(st)) return placeOffset(st, yaw, v);
  return rigPlace(st.cfg, rigNow(st), yaw, v, zoom);
}

/** ⭐⭐⭐ (2026-10-16) THE CAMERA'S FRAME now — derived from the piece's place at the camera's orbit place, on the same turn; between rings 2 and 3 the
 * semi-isometric hold — the whole composition is `cameraFrameHeld` (`input/camera_frame.ts`), its up carried from the last frame drawn (`st.cameraPrev` — the ORBIT's frame, whatever camera the screen shows over it: the way in, a hover). */
export function cameraFrameNow(st: SceneState, cam: OrbitAt, off?: CameraAngleOffset, dtMs?: number): RigCameraFrame {
  if (assemblyOn(st)) return assemblyCameraFrame(st, cam, off, dtMs); // ⭐⭐⭐ (2026-10-28) behind the piece along its direction
  // ⭐⭐⭐ (2026-10-21) over a horizontal face the TOP FACE PAUSE's share as drawn (`st.topPauseShown`) turns the camera half round while the piece waits
  return cameraFrameHeld(st.cfg, st.rigFrom, st.rigTo, st.rigShare, cam.pause === undefined ? { ...cam, pause: st.topPauseShown } : cam, off, st.cameraPrev ?? null, dtMs);
}

/**
 * ⭐⭐⭐ (2026-10-16, the owner: *"fix the rotation at the camera's yaw when the gizmo moves"*) — the gizmo moved onto a face (`normal`, world; `null`:
 * none): the new turn takes the curve's direction halfway between rings 2 and 3, at the camera's yaw, onto that normal (`rigRotationFor`), the rings'
 * centres beyond the piece as the camera sees it (`rigBetaFor`); blended from the turn it had (the nearer end of a blend in progress).
 */
export function retargetGizmo(st: SceneState, to: Vec3, normal: Vec3 | null, host: string | null = null): void {
  // ⭐⭐ (2026-10-28) the orbit around the assembly: the ray places the gizmo — a tap on a part no longer moves it
  if (assemblyOn(st)) return;
  // ⭐⭐ (2026-10-25) the top face pause's roll under way: the change WAITS for its nearer end (`topPauseFrame` finishes or unwinds it, then makes the change)
  if (pauseUnderWay(horizontalShare(st.cfg, st.rigTo) >= 1, st.topPause)) {
    st.gizmoPending = { to, normal, host, end: pauseEndNearer(st.topPause) };
    return;
  }
  st.gizmoPending = null;
  const yaw = st.orbit.yaw;
  const cam = st.camera.position;
  st.rigFrom = rigNow(st); // ⭐ the turn as it stands, a blend in progress included — never a jump
  st.rigShare = 0;
  // ⭐ the new near side the way nearer the old one (it only picks which way a swing turns) — a gizmo change never turns it half a round
  // ⭐⭐ (2026-10-16) the nearer of the two turns at this yaw (`rigTurnFor`): the piece stays on its side through the gizmo's change
  // ⭐⭐⭐ (2026-10-18) the curve turned onto the face SNAPPED BY GRAVITY (`snapToGravity`) — two curves only: horizontal, vertical (its own heading)
  st.rigTo = rigTurnFor(st.cfg, yaw, st.orbit.elevation, snapToGravity(normal), [cam.x - to[0], 0, cam.z - to[2]], st.rigFrom);
  st.centreBlend.retarget(to);
  // ⭐⭐ (2026-10-19) the part the gizmo now rests on — its faces alone give the quads (`quadSourceIds`)
  if ((st.gizmoHost ?? null) !== host) {
    st.gizmoHost = host;
    st.orientDirty = true;
  }
  // ⭐⭐⭐ (2026-10-20) and its FACE — the fourth quad (`quadFrames`)
  const was = st.gizmoNormal ?? null;
  if ((was === null) !== (normal === null) || (was !== null && normal !== null && was[0] * normal[0] + was[1] * normal[1] + was[2] * normal[2] < Math.cos(Math.PI / 180))) st.orientDirty = true;
  st.gizmoNormal = normal;
  syncCentre(st);
}

/** Read the blended centre into the scene, and show the chosen target. */
export function syncCentre(st: SceneState) {
  const c = st.centreBlend.centreM;
  st.orbitCentreM = new Vector3(c[0], c[1], c[2]);
  // ⭐⭐ THE MARKER JUMPS TO THE CHOSEN BARYCENTRE IMMEDIATELY, while the camera
  // migrates to it. Owner's instruction, and it is the right reading of what the
  // marker is FOR: it exists to show which barycentre rule 1 SELECTED, so a marker
  // that crawls along with the camera makes the selection harder to read rather
  // than easier. ⚠ The migration is still visible — as the gap between the camera
  // and a marker that is already where it is going.
  const t = st.centreBlend.targetM;
  st.centreMarker?.position.set(t[0], t[1], t[2]); // ⏸ (2026-11-14) the marker commented out
}


/** Put the camera where the rig surface says, clamped away from the near plane. */

/**
 * ⭐ Write the orbit rig's pose onto the camera — the one writer every camera event calls (reset,
 * startup, a slider, the orbit drag; ⛔ 2026-11-13 no pinch, no wheel: the zoom deleted).
 */
export function applyCamera(st: SceneState) {
  // ⛔⛔ THE APPROACH SWING IS DELETED (`D120`, 2026-09-27): the rig pose is the camera, with no
  // offset added on top.
  const pose = st.orbit.pose(st.demoCameraScale); // ⭐ (2026-11-13) the rig at 1 — the demo alone scales it
  // ⛔ The rig gives a DIRECTION and a distance; the clamp may only shorten it.
  // Clamping the components independently would change the viewing ANGLE, which is
  // not what a near-plane guard is for.
  const wanted = pose.radiusM;
  const allowed = clampCameraRadiusM(wanted, st.cfg);
  const k = wanted > 1e-9 ? allowed / wanted : 1;
  // ⭐ Prototype: with a green box, the rig puts the BOX where it put the camera — the camera follows it
  // (`green_box_wiring.ts`). Without one (`Scene_0`), the camera as before.
  if (st.greenBox !== null) {
    const c = st.orbitCentreM;
    st.greenBoxRigM = [c.x + pose.offsetM[0] * k, c.y + pose.offsetM[1] * k, c.z + pose.offsetM[2] * k];
    return;
  }
  // ⭐⭐ (2026-12-03, his report on `Scene_2`: *"when the case is seated, the camera moves strangely to a tilted view"* — `SCENE_2_REWORK.md` §4.8,
  // `SCENE_WORKFLOW.md` §10.3 C14) THE SCENE ORBIT OWNS ITS UP — the world's: the piece orbit leaves its own on the camera (over a level face, looking
  // down, across the view) and the switch to the scene orbit blends to what it reads back here. ⚠ BEFORE the position: the arc-rotate camera reads
  // its angles in its up's frame. An up already the world's left as it is.
  const u = st.camera.upVector;
  if (u.x !== 0 || u.y !== 1 || u.z !== 0) st.camera.upVector = new Vector3(0, 1, 0);
  st.camera.setPosition(
    st.orbitCentreM.add(
      new Vector3(
        pose.offsetM[0] * k,
        pose.offsetM[1] * k,
        pose.offsetM[2] * k,
      ),
    ),
  );
  st.camera.setTarget(st.orbitCentreM);
}


// ⛔⛔ (2026-11-13, the owner: *"remove the zoom function entirely"*) `pinchPair` and `updatePinch` (the pinch zoom) deleted.

