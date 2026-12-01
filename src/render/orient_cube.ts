/**
 * ⭐⭐⭐ prototype — **THE LEVEL'S ORIENTATIONS AND THE RESTING-FACE QUADS** (`RESTING_FACE_ALIGNMENT.md` §21–§25; the owner, 2026-10-12).
 *
 * ⛔⛔ (2026-10-12, *"remove the cube, the replica, the window, the sliders. keep the left click/first touch outside which triggers the
 * equivalent to left click/first touch on the pink face of the cube (it now passes through the quads instead of the cube)"*) — the
 * orientation window is deleted (its polyhedron, its copy of the piece, its window, its position / size / follow sliders, the cube held). What
 * stays:
 * - the level's DISTINCT face directions (`core/orientation_set.ts`; the seated parts' and the frozen bodies'; read again at every goal commit);
 * - the RESTING-FACE QUADS: one per plane of the directions at the resting face's centre, the LIT direction's quad edged YELLOW
 *   (*"highlight in yellow the quad which corresponds to the pink face of the cube"*) — the piece zone's (`IN14`, `PIECE_TURN.md` §4.3: `pieceTurnLit`),
 *   shown while its gesture lives (`pieceTurnQuadsShare`);
 * - the stuck piece's red pop-up (`pieceStuckFrame`, D-P14).
 * ⛔⛔ (2026-12-01, `IN14` P8 — `PIECE_TURN.md` §10) the inputs the piece zone replaced deleted with its switch: the quads shown by the distance and their
 * size curve, the yellow quad by yaw (the carousel), the tap on a quad, the tap on empty space's alignment, the red quad's turn check.
 * ⛔ Rules here are the drawing; the directions are `core/orientation_set.ts`'s, the turns `piece_turn_wiring.ts`'s.
 */
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { VertexData } from "@babylonjs/core/Meshes/mesh.vertexData";
import { CreateLines } from "@babylonjs/core/Meshes/Builders/linesBuilder";
import { quadEdgeAlpha, quadFillAlpha } from "../input/quad_gate";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Quaternion, Vector3 } from "@babylonjs/core/Maths/math.vector";
import { distinctDirections, distinctPlanes } from "../core/orientation_set";
import { add, dot, normalize, qRotate, scale, sub, type Vec3 } from "../core/vec";
import { trackingMetresPerPx } from "../input";
import { blockedMessage, pieceRespawnArmed } from "../input/piece_orbit_solver";
import { showBlockedPopup } from "./goal_popup";
import { orientationFrames, pieceStuckFrame } from "./green_box_wiring";
import { pieceTurnLit, pieceTurnQuadsShare } from "./piece_turn_wiring";
import type { SceneState } from "./scene_state";

const SAME_DIR = Math.cos((1 * Math.PI) / 180);
/** ⭐ (2026-10-12) the resting-face quads: their full size (× the piece's radius), their glass, their edges, the pink direction's yellow. */
const QUAD_SIZE = 1.4;
const QUAD_EDGE = new Color3(0.75, 0.78, 0.85);
const QUAD_LIT = new Color3(1, 0.85, 0.1);
/** ⭐ (2026-10-13, *"Rotation Blocked by piece : in such case, highlight the quad in red instead of yellow and back to yellow when rotation is allowed again"*) —
 * ⛔ (2026-12-01, IN14 P8) the red quad's own turn check deleted; red while the alignment's ease is HELD (`restAlignHeld`, the third audit) */
const QUAD_BLOCKED = new Color3(1, 0.15, 0.1);

/** ⭐ A direction's short name — the virtual pink face's label and key. */
export function dirLabel(n: Vec3): string {
  return `(${n.map((v) => (Math.abs(v) < 5e-3 ? 0 : v).toFixed(2)).join(", ")})`;
}

function unlit(st: SceneState, name: string, colour: Color3, alpha: number): StandardMaterial {
  const m = new StandardMaterial(name, st.scene);
  m.disableLighting = true;
  m.emissiveColor = colour.clone();
  m.alpha = alpha;
  m.backFaceCulling = false;
  return m;
}

/** ⭐ The orbited piece's resting-face centre in the world, as it stands now; `null` with none. */
function restingCentreWorld(st: SceneState): Vec3 | null {
  const p = st.orbitPieces.find((o) => o.mesh === st.greenBox);
  if (p === undefined || p.restingFace === null) return null;
  const r = p.mesh.rotationQuaternion ?? Quaternion.Identity();
  const c = qRotate([r.w, r.x, r.y, r.z], p.restingCentre);
  return [p.mesh.position.x + c[0], p.mesh.position.y + c[1], p.mesh.position.z + c[2]];
}

/**
 * ⭐ Every frame: the directions read again on a goal commit; the stuck check and its red pop-up; the quads placed and lit (the piece zone's lit quad).
 * ⛔ (2026-12-01, IN14 P8) the yellow quad by yaw (`carouselQuad`), the quad tapped (`orientShown`) and the red quad's turn check (`quadTurnFrame`) deleted.
 */
export function orientCubeFrame(st: SceneState): void {
  if (st.orientDirty) {
    st.orientDirty = false;
    st.orientDirs = distinctDirections(orientationFrames(st));
  }
  // ⭐⭐ (2026-10-13, the owner: *"In such case the piece is blocked, Add a pop up message (same kind as the pop up when a part reach its goal) in red (instead of green) with written “Part is blocked. Double-click the part to restart” in desktop or “Part is blocked. Double-tap the part to restart” in mobile."*) — the red pop-up while the piece is STUCK (its position input and its quad's turn both blocked)
  // ⭐⭐ (2026-10-13, *"the red message shall appear if all delta position and quad rotations are blocked"*) — EVERY position step and EVERY quad turn blocked (`pieceStuckFrame`), not only the last input and the yellow quad
  pieceStuckFrame(st);
  // ⭐ (§12) the position AND the turns — ⛔ it read one flag twice
  const stuck = pieceRespawnArmed(st.pieceStuck.position, st.pieceStuck.turns);
  if (stuck !== (st.blockedShown === true)) {
    st.blockedShown = stuck;
    const coarse = typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
    showBlockedPopup(st, stuck ? blockedMessage(coarse) : null);
  }
  restingQuadsFrame(st, pieceTurnLit(st)); // ⭐⭐⭐ (IN14 §4.3) the piece zone: its lit quad
}

/**
 * ⭐⭐ (2026-10-12, the owner: *"at the center of the resting face, create quads which match with the orientations of the faces of the polyhedron"*
 * → *"highlight in yellow the quad which corresponds to the pink face of the cube"*) — one quad per distinct PLANE of the directions
 * (`distinctPlanes`: a cube's three), square to the world, centred on the orbited piece's resting face, faint glass with faint edges; the
 * quad of the LIT direction (`shown`) edged YELLOW. ⭐⭐⭐ (2026-11-25, IN14 §4.3) shown while the piece zone's gesture lives (and held, then faded) — at
 * ANY distance, at full size (1.4 × the piece's radius; ⛔ 2026-12-01, P8: the size by the gizmo's distance, `quadSize`, deleted). Rebuilt when the directions
 * or the piece change; placed every frame.
 */
function restingQuadsFrame(st: SceneState, shown: number): void {
  const p = st.orbitPieces.find((o) => o.mesh === st.greenBox);
  const key = `${p?.mesh.name ?? ""}|${st.orientDirs.map((d) => dirLabel(d.normal)).join(";")}`;
  if (st.restingQuads === null || st.restingQuads.key !== key) {
    st.restingQuads?.root.dispose(false, true);
    st.restingQuads = null;
    if (p === undefined || st.orientDirs.length === 0) return;
    const root = new TransformNode("resting-quads", st.scene);
    const quads = distinctPlanes(st.orientDirs.map((d) => d.normal)).map((n, i) => {
      // the quad's two in-plane axes
      const seed: Vec3 = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
      const a = normalize(sub(seed, scale(n, dot(seed, n))))!;
      const b: Vec3 = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]];
      const corners = [add(a, b), sub(a, b), scale(add(a, b), -1), sub(b, a)].map((v) => scale(v, 0.5));
      const fill = new Mesh(`resting-quad-${i}`, st.scene);
      const data = new VertexData();
      data.positions = corners.flatMap((v) => [v[0], v[1], v[2]]);
      data.indices = [0, 1, 2, 0, 2, 3];
      data.applyToMesh(fill, false);
      const fm = unlit(st, `resting-quad-${i}-mat`, Color3.White(), quadFillAlpha(false, st.cfg.quadUnlitAlpha));
      fm.disableDepthWrite = true;
      fill.material = fm;
      fill.isPickable = false;
      // ⭐ (2026-10-12, the owner: *"show the quads even if they are occluded by the piece"*) — drawn after the scene, its depth cleared
      fill.renderingGroupId = 1;
      fill.parent = root;
      const edges = CreateLines(`resting-quad-${i}-edges`, { points: [...corners, corners[0]!].map((v) => new Vector3(v[0], v[1], v[2])), useVertexAlpha: true }, st.scene); // ⛔⛔ (2026-10-15) without it a line mesh does not blend: the edges' alpha was ignored (*"the slider does not change the opacity"*)
      edges.isPickable = false;
      edges.renderingGroupId = 1;
      edges.parent = root;
      return { normal: n, fill, edges };
    });
    st.restingQuads = { key, root, quads, growth: 1, shown: false };
  }
  const q = st.restingQuads;
  const at = restingCentreWorld(st);
  if (q === null || p === undefined || at === null) return;
  // ⛔⛔ (2026-12-01, IN14 P8) the quads by the gizmo's distance (hidden nearer than 65 % of the rings' farthest, `quadsShownFromM`) and their size curve
  // (`quadSize`, `quadGrowthLogK`) deleted with the switch
  // ⭐ (2026-11-14) a `.glb` part's proxy is never drawn (its own meshes are): it counts as shown (`model_bodies_wiring.ts`)
  // ⭐⭐⭐ (2026-11-25, IN14 §4.3) the piece zone: shown while its gesture lives (and held, then faded) — at ANY distance, at full size
  const share = pieceTurnQuadsShare(st, performance.now());
  const show = st.greenBox !== null && p.mesh.isEnabled() && (p.mesh.isVisible || p.mesh.metadata?.modelBody === true) && share > 0;
  for (const x of q.quads) {
    x.fill.isVisible = show;
    x.edges.isVisible = show;
  }
  const full = QUAD_SIZE * 2 * p.mesh.getBoundingInfo().boundingSphere.radius;
  // ⭐ (2026-10-12, *"make the quad minimum one pixel"*; it was 0.01 × the piece's radius) — the smallest side: ONE PIXEL on the glass at the
  // quads' distance from the camera
  const cam = st.camera.position;
  const onePx = trackingMetresPerPx(Math.hypot(at[0] - cam.x, at[1] - cam.y, at[2] - cam.z), st.camera.fov, st.canvas.clientHeight);
  q.shown = show; // ⭐ *"same for the outline as for the quads: min 1 pixel, hidden below half max distance"* — the resting contour hidden with the quads (`restingFillFrame`)
  if (!show) {
    q.growth = Math.min(1, onePx / full);
    return;
  }
  // ⭐ at the resting face's centre, as the piece stands now
  q.root.position.set(at[0], at[1], at[2]);
  q.growth = 1; // ⭐ at full size
  q.root.scaling.setAll(full);
  // ⭐⭐ (2026-10-12, *"highlight in yellow the quad which corresponds to the pink face of the cube"*) — the lit direction's plane
  const pn = shown >= 0 ? (st.orientDirs[shown]?.normal ?? null) : null;
  for (const x of q.quads) {
    const lit = pn !== null && Math.abs(dot(x.normal, pn)) >= SAME_DIR;
    x.edges.color = lit ? (st.restAlignHeld ? QUAD_BLOCKED : QUAD_LIT) : QUAD_EDGE; // ⭐ (2026-10-13) RED while its turn is held (the third audit; ⛔ 2026-12-01, P8: its own check deleted)
    // ⭐⭐ (2026-10-15, the owner: *"non-yellow quads' edges go from 0.45 to 0.2 and their fills from 0.12 to 0.05. The yellow quad is unchanged."*)
    x.edges.alpha = quadEdgeAlpha(lit, st.cfg.quadUnlitAlpha) * share;
    (x.fill.material as StandardMaterial).alpha = quadFillAlpha(lit, st.cfg.quadUnlitAlpha) * share;
  }
}
