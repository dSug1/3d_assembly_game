/**
 * ⭐⭐⭐ prototype — the level's set of orientations (⛔ its polyhedron and window deleted 2026-10-12) (`RESTING_FACE_ALIGNMENT.md` §21; the owner, 2026-10-12: *"Make sure that
 * the cube gets updated to the proper polyhedron with the distinct face directions in the scene"*).
 */
import { describe, expect, it } from "vitest";
import { distinctDirections } from "../src/core/orientation_set";
import { dot, type Vec3 } from "../src/core/vec";

const AXES: Vec3[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];

describe("⭐⭐⭐ the level's distinct face directions", () => {
  it("⭐ normals within the tolerance are ONE direction; its axes the union of theirs, deduplicated up to sign", () => {
    const d = distinctDirections([
      { normal: [0, 1, 0], axes: [[1, 0, 0], [0, 0, 1]] },
      { normal: [0.0001, 1, 0], axes: [[-1, 0, 0]] }, // the same direction, the same axis reversed
      { normal: [1, 0, 0], axes: [[0, 1, 0]] },
      { normal: [0, 1, 0], axes: [[0.7071, 0, 0.7071]] }, // a third axis on +y (a part yawed 45°)
    ]);
    expect(d).toHaveLength(2);
    expect(d[0]!.axes).toHaveLength(3);
    expect(d[1]!.axes).toHaveLength(1);
  });
  it("⭐ an axis is laid in its direction's plane", () => {
    const d = distinctDirections([{ normal: [0, 1, 0], axes: [[1, 0.2, 0]] }]);
    expect(dot(d[0]!.axes[0]!, [0, 1, 0])).toBeCloseTo(0, 12);
  });
});

import { existsSync, readFileSync } from "node:fs";
import { DEFAULT_CONFIG } from "../src/input/gestureConfig";
const code = (f: string) => readFileSync(new URL(`../src/${f}`, import.meta.url), "utf8");

describe("⭐⭐⭐ the orientation cube, wired (2026-10-12, *\"Start with 2, sit against this face\"*)", () => {
  it("⭐⭐ rebuilt at the boot's goal baseline and at every goal commit; from the SEATED parts and the frozen bodies only, never the orbited pieces", () => {
    expect(code("render/goal_commit_wiring.ts")).toMatch(/const reached = st\.goalCommit\.commit\([^)]*\);\s*(?:\/\/[^\n]*\n\s*)*st\.orientDirty = true;/);
    expect(code("render/orient_cube.ts")).toMatch(/if \(st\.orientDirty\) \{\s*st\.orientDirty = false;\s*st\.orientDirs = distinctDirections\(orientationFrames\(st\)\);/);
    const g = code("render/green_box_wiring.ts");
    expect(g).toContain("if (o.frozen !== true || orbited.has(id)) continue;"); // ⭐ (2026-10-20) never the orbited pieces — the biggest frozen body
    expect(g).toContain("return quadFrames(base.length > 0 ? base : GRAVITY_FRAMES, gizmo);"); // ⭐ (2026-10-20) its three planes (else gravity's), then the gizmo face's
  });
  it("⭐⭐ a facet is a VIRTUAL pink face — the resting face sits against it (`alignFaceOf` reads it first); the lit facet tapped again rolls", () => {
    const g = code("render/green_box_wiring.ts");
    expect(g).toMatch(/const d = st\.pinkDir;\s*if \(d === null\) return null;\s*return \{\s*label: `cube \$\{dirLabel\(d\.normal\)\}`,/); // ⭐ (2026-10-12) the cube's facet ONLY
    expect(g).toContain("st.pinkTargetNormal = target?.normal ?? null;");
    // ⛔ (2026-12-01, IN14 P8) the quad's tap (`orientCubeTap`) deleted: the piece zone's snap sets the virtual pink face (its lit quad), the roll is its own
    expect(code("render/orient_cube.ts")).not.toMatch(/function orientCubeTap|rollRestingFace|alignRestingFace/);
    expect(code("render/piece_turn_wiring.ts")).toMatch(/st\.pinkDir = dir;\s*ok = alignRestingFace\(st, now\);/); // ⛔ (2026-10-12) no scene pink face to clear
    // ⛔ (2026-10-12, *"Alignment of resting face shall be with the cube only"*) — nothing ever clears the cube's facet: no part's face takes its
    // place; the boot sets the cube's +y (`BOOT_UP`)
    expect(code("render/hold_wiring.ts")).not.toContain("st.pinkDir = null");
    expect(g).not.toContain("st.pinkDir = null");
  });
});


const flat = (f: string) => code(f).replace(/\s+/g, " ");

describe("⭐⭐ the boot fix (2026-10-12, *\"Fix the boot\"*): with no pink face, the FROZEN body's face pointing most UP — the floor's top", () => {
  it("⭐ `alignFaceOf`'s fallback asks `faceToward` for +y, never the direction from the body's first face", () => {
    // ⭐ (2026-10-12, *"The boot alignment … could become simply the cube's +y facet"*) — the floor's top direction without a pink face
    expect(flat("render/green_box_wiring.ts")).toContain("const BOOT_UP: OrientDirection = { normal: [0, 1, 0], axes: [[1, 0, 0], [0, 0, 1]] };");
    expect(code("render/green_box_wiring.ts")).toContain("st.pinkDir = BOOT_UP;");
    expect(code("render/green_box_wiring.ts")).not.toContain("[piece[0] - faces[0]!.centre[0], piece[1] - faces[0]!.centre[1], piece[2] - faces[0]!.centre[2]]");
  });
});

describe("⛔ the candidate direction (2026-10-19)", () => {
  it("⛔ the quad facing the camera most (`candidateFace`) is deleted — ⛔ (2026-12-01, IN14 P8) and the yellow quad by yaw after it (`input/quad_carousel.ts`)", () => {
    expect(existsSync(new URL("../src/input/orient_window.ts", import.meta.url))).toBe(false); // the module deleted whole (its last rules gone)
    expect(existsSync(new URL("../src/input/quad_carousel.ts", import.meta.url))).toBe(false); // ⭐ (P8) the lit quad is the piece zone's
  });
});

import { distinctPlanes } from "../src/core/orientation_set";
describe("⭐⭐ the resting-face quads (2026-10-12, *\"at the center of the resting face, create quads which match with the orientations of the faces of the polyhedron. highlight the quad which corresponds to the resting face plane in yellow edges\"*)", () => {
  it("⭐ the distinct PLANES: opposite normals are one — a cube's six directions give three", () => {
    expect(distinctPlanes(AXES)).toHaveLength(3);
    expect(distinctPlanes([[0, 1, 0], [0, -1, 0]])).toHaveLength(1);
    const s = Math.SQRT1_2;
    expect(distinctPlanes([...AXES, [s, s, 0], [-s, -s, 0]])).toHaveLength(4);
  });
  it("⭐ wired: one quad per plane at the resting face's centre", () => {
    const c = flat("render/orient_cube.ts");
    expect(c).toContain("const quads = distinctPlanes(st.orientDirs.map((d) => d.normal)).map((n, i) => {");
    expect(c).toContain("const c = qRotate([r.w, r.x, r.y, r.z], p.restingCentre); return [p.mesh.position.x + c[0], p.mesh.position.y + c[1], p.mesh.position.z + c[2]];");
    expect(c).toContain("q.root.position.set(at[0], at[1], at[2]);");
  });
});

import * as orientationSet from "../src/core/orientation_set";
describe("⭐⭐ the quads: their size with the gizmo's distance, capped; a click aligns to the side clicked (2026-10-12)", () => {
  it("⛔⛔ (2026-12-01, IN14 P8) the size by the gizmo's distance (`quadSize`, `quadGrowthLogK`) and the quads hidden nearer than 65 % of the farthest (`quadsShownFromM`) deleted — at full size, shown by the piece zone's gesture", () => {
    const m = orientationSet as unknown as Record<string, unknown>;
    for (const k of ["quadSize", "quadSide", "quadsShownFromM", "QUADS_SHOWN_FROM_SHARE"]) expect(m[k]).toBeUndefined();
    expect((DEFAULT_CONFIG as unknown as Record<string, unknown>).quadGrowthLogK).toBeUndefined();
    const c = flat("render/orient_cube.ts");
    expect(c).toContain("const QUAD_SIZE = 1.4;");
    expect(c).not.toContain("QUAD_MIN"); // ⭐ *"make the quad minimum one pixel"* (it was 0.01)
    expect(c).toContain("const onePx = trackingMetresPerPx(Math.hypot(at[0] - cam.x, at[1] - cam.y, at[2] - cam.z), st.camera.fov, st.canvas.clientHeight);");
    expect(c).toContain("const show = st.greenBox !== null && p.mesh.isEnabled() && (p.mesh.isVisible || p.mesh.metadata?.modelBody === true) && share > 0;");
    expect(c).toContain("q.growth = 1; // ⭐ at full size q.root.scaling.setAll(full);");
    expect(c).not.toContain("quadSize(");
    expect(c).not.toContain("dRef");
    expect(c).not.toContain("GIZMO_RING_PX");
    expect(code("render/tuning_menu.ts")).not.toContain('"quadGrowthLogK"');
  });
  it("⛔⛔ (2026-12-01, IN14 P8) the tap on a quad deleted (`restingQuadPointer`, `orientCubeTap`, the side clicked `quadSide`)", () => {
    const c = flat("render/orient_cube.ts");
    expect(c).not.toContain("function restingQuadPointer");
    expect(c).not.toContain("function orientCubeTap");
    expect(flat("render/pointer_wiring.ts")).not.toContain("restingQuadPointer(");
    expect(code("render/scene_state.ts")).not.toContain("quadPress:");
  });
});

describe("⛔⛔ the window deleted; the quads carry it (2026-10-12, *\"remove the cube, the replica, the window, the sliders. keep the left click/first touch outside which triggers the equivalent to left click/first touch on the pink face of the cube (it now passes through the quads instead of the cube)\"*)", () => {
  it("⛔ no polyhedron, no copy, no window, no sliders, no cube held, no cursor follow", () => {
    const c = code("render/orient_cube.ts");
    expect(c).not.toMatch(/orientCubePointer|orientFollowCursor|orientHoldStep|replicaFrame|pieceCopy|facetPolytope|orient-polyhedron|orient-window/);
    expect(code("render/scene_state.ts")).not.toMatch(/orientCube:|orientRect|orientHold|orientDriver|orientWindow|orientFollow/);
    expect(code("render/pointer_wiring.ts")).not.toMatch(/orientCubePointer|orientFollowCursor/);
    expect(code("render/tuning_menu.ts")).not.toMatch(/orientCubeSizePct|orientWindow/);
    expect(code("render/scene.ts")).not.toMatch(/orientWindowBoot|orientCubeSizePct/);
    // ⭐ (2026-10-13) `restingPreview` is BACK — the yellow quad's turn check (`COLLISION.md` §11), not a copy in a window
    expect(code("render/green_box_wiring.ts")).not.toMatch(/pieceCopy|replicaFrame/);
    const cfg = DEFAULT_CONFIG as unknown as Record<string, unknown>;
    for (const k of ["orientCubeSizePct", "orientWindowXPct", "orientWindowYPct", "orientWindowFollow"]) expect(cfg[k]).toBeUndefined();
  });
  it("⭐⭐ the LIT direction: the piece zone's (⛔ 2026-12-01, IN14 P8: the pink direction by yaw, `carouselQuad`, and the one tapped, `orientShown`, deleted)", () => {
    const c = flat("render/orient_cube.ts");
    expect(c).not.toContain("carouselQuad(");
    expect(c).toContain("restingQuadsFrame(st, pieceTurnLit(st)); // ⭐⭐⭐ (IN14 §4.3) the piece zone: its lit quad");
    expect(c).not.toContain("st.orientShown");
    expect(code("render/scene_state.ts")).not.toMatch(/orientShown:|orientCarousel\?:/);
  });
  it("⭐⭐ *\"highlight in yellow the quad which corresponds to the pink face of the cube\"* — the pink direction's plane, not the resting face's", () => {
    const c = flat("render/orient_cube.ts");
    expect(c).toContain("const pn = shown >= 0 ? (st.orientDirs[shown]?.normal ?? null) : null;");
    expect(c).toContain("const lit = pn !== null && Math.abs(dot(x.normal, pn)) >= SAME_DIR;");
    expect(c).not.toContain("QUAD_SAME");
  });
  it("⛔⛔ (2026-12-01, IN14 P8) a tap on empty space no longer taps the pink direction: a single tap does nothing, a double tap undoes (§4.7)", () => {
    expect(flat("render/orient_cube.ts")).not.toContain("function orientTapShown");
    expect(flat("render/pointer_wiring.ts")).not.toContain("orientTapShown(st)");
    expect(flat("render/pointer_wiring.ts")).toContain("if (!gizmoTapped) pieceZoneEmptyTap(st, routed.pressed, s.t);");
  });
});

describe("⛔⛔ the piece before any quad (2026-10-12, *\"make sure the click/touch on the faces of the green piece to select the resting face takes precedence to the click/touch on any quad\"*)", () => {
  it("⛔ (2026-12-01, IN14 P8) no quad is picked any more: the quads are never pickable, the piece's tap the only one", () => {
    const c = flat("render/orient_cube.ts");
    expect(c).not.toContain("fills.includes(m as Mesh)");
    expect(c).toContain("fill.isPickable = false;");
    expect(c).toContain("edges.isPickable = false;");
  });
});

describe("⭐⭐ the resting face's yellow contour scales as the quads (2026-10-12, *\"scale the yellow highlight of the resting face in the same way as the quads\"*)", () => {
  it("⭐ the quads' growth kept each frame; the fill (its contour's parent) scaled by it about the face's centre", () => {
    expect(flat("render/orient_cube.ts")).toContain("q.growth = 1; // ⭐ at full size q.root.scaling.setAll(full);"); // ⭐ (2026-12-01, IN14 P8) at full size
    const g = flat("render/green_box_wiring.ts");
    // ⭐⭐ *\"same for the outline as for the quads: min 1 pixel, hidden below half max distance\"*
    // ⭐ (2026-10-14) shown in the MIRROR too (the quads hidden, growing again toward the gizmo)
    // ⛔ (2026-10-14, *"keep the yellow highlight of the resting face at full scale, do not diminish it"*) the contour no longer scales: always shown, full
    // ⛔ (2026-10-15) shown with the quads or a slide only (`restingContourShown`)
    expect(g).toContain("for (const c of fill.getChildMeshes(true)) c.isVisible = shown;");
    expect(g).toContain("const k = 1;");
    expect(flat("render/orient_cube.ts")).toContain("q.shown = show;");
    expect(g).toContain("fill.position.set(c[0] * (1 - k) + n[0] * lift, c[1] * (1 - k) + n[1] * lift, c[2] * (1 - k) + n[2] * lift);");
  });
});

import * as orbitModule from "../src/input/orbit";
import { elevationAtDistance, orbitOffset } from "../src/input/orbit";
import { sceneConfig } from "../src/input/scene_rig";
import { SCENE_1 } from "../src/content/scene_1";
import { clampPieceRadiusM } from "../src/input/green_box";
describe("⭐⭐ the 1st and 4th rings at 6 m (5 m, then mirrored at 51°, both REVERTED: *\"revert to the 6m max distance geometry as it was in previous commit\"*); the boot still 3 m (2026-10-12, *\"modify the 1st and 4th ring so that the piece can go up to 6 m away from the yellow gizmo\"* → *\"double rings 1 and 4, keep the piece at 3m boot view as it is (everything mentionned here is with zoom=1)\"*)", () => {
  const cfg = sceneConfig(DEFAULT_CONFIG, SCENE_1.orbit);
  it("⭐ the 1st and 4th rings doubled: 6.0 m from the centre at zoom 1; the piece's own cap 6 m (it was the camera's 3 m)", () => {
    expect([cfg.orbitTopRadiusM, cfg.orbitTopHeightM, cfg.orbitBottomRadiusM, cfg.orbitBottomHeightM]).toEqual([5.1, 3.15, 5.1, -3.15]);
    expect(orbitOffset(cfg, 0, 1, 1).radiusM).toBeCloseTo(5.9944, 4);
    expect(orbitOffset(cfg, 0, 0, 1).radiusM).toBeCloseTo(5.9944, 4);
    expect(clampPieceRadiusM(5.99, cfg)).toBeCloseTo(5.99, 12);
    expect(clampPieceRadiusM(7, cfg)).toBe(6);
    // ⛔ (2026-12-01, IN14 P8) the range the quads' size spanned (`pieceDistanceRange`) deleted with the quads by the distance
    expect("pieceDistanceRange" in orbitModule).toBe(false);
  });
  it("⭐ the boot: on the way up to the 1st ring, where the rings are 3 m from the centre", () => {
    expect(SCENE_1.orbit?.bootDistanceM).toBe(3);
    const v = elevationAtDistance(cfg, 3);
    expect(v).toBeGreaterThan(0.5);
    expect(v).toBeLessThan(1);
    expect(orbitOffset(cfg, 0, v, 1).radiusM).toBeCloseTo(3, 6);
    expect(orbitOffset(cfg, 0, v + 0.01, 1).radiusM).toBeGreaterThan(3);
    expect(elevationAtDistance(cfg, 7)).toBe(1);
    expect(code("render/scene.ts")).toContain("? elevationAtDistance(st.cfg, bootDistanceM)");
  });
});

describe("⭐ the quads seen through the piece (2026-10-12, *\"show the quads even if they are occluded by the piece\"*)", () => {
  it("⭐ fill and edges in rendering group 1 — drawn after the scene, its depth cleared", () => {
    const c = flat("render/orient_cube.ts");
    expect(c).toContain("fill.isPickable = false; // ⭐ (2026-10-12, the owner: *\"show the quads even if they are occluded by the piece\"*) — drawn after the scene, its depth cleared fill.renderingGroupId = 1;");
    expect(c).toContain("edges.isPickable = false; edges.renderingGroupId = 1;");
  });
});

describe("⭐⭐ the quad tapped stays yellow until the next drag (2026-10-12, *\"if one quad is clicked, it becomes the yellow quad since the left click/first touch on empty will keep on rolling the resting piece on this quad until the next delta position\"*)", () => {
  it("⛔ (2026-12-01, IN14 P8) no quad is tapped any more: the drag drops nothing", () => {
    expect(flat("render/pointer_wiring.ts")).not.toContain("st.orientShown.clicked = null");
    expect(code("render/orient_cube.ts").match(/clicked = null/g)).toBeNull();
  });
});

describe("⛔ the quads' reachability alert deleted (2026-10-19, the owner: *\"remove that alert\"*)", () => {
  it("⛔ no ring measurement, no HUD alert — by yaw every quad lights every lap at any elevation; the yellow by yaw wired", () => {
    expect(existsSync(new URL("../src/input/orient_window.ts", import.meta.url))).toBe(false);
    expect(flat("render/hud_paint.ts")).not.toContain("ringQuadAlert");
    expect(flat("render/orient_cube.ts")).not.toContain("ringQuadCheck");
    expect(flat("render/orient_cube.ts")).not.toContain("carouselQuad("); // ⛔ (2026-12-01, IN14 P8) the yellow by yaw deleted too: the piece zone's lit quad
  });
});

import { MIRROR_BLEND_RAD, mirroredPitchOffset } from "../src/input/follow_camera";
describe("⭐⭐ the camera's pitch offset MIRRORED below the level (2026-10-13, *\"Mirror the pitch offset\"* — the 4th ring's horizontal quad)", () => {
  it("⭐ above the level up, below it down, blended through ±5° of the ring's pitch (no jump)", () => {
    const off = (2 * Math.PI) / 180;
    const ring = (31.7 * Math.PI) / 180;
    expect(mirroredPitchOffset(ring, off)).toBeCloseTo(off, 12); // the 1st ring: up, as before
    expect(mirroredPitchOffset(-ring, off)).toBeCloseTo(-off, 12); // the 4th ring: DOWN — its mirror
    expect(mirroredPitchOffset(0, off)).toBe(0); // at the level: none
    expect(mirroredPitchOffset(MIRROR_BLEND_RAD / 2, off)).toBeCloseTo(off / 2, 12); // half through the blend
    expect(MIRROR_BLEND_RAD).toBeCloseTo((5 * Math.PI) / 180, 12);
  });
  it("⭐ wired: the camera (`cameraOffset`) — ⛔ (2026-11-13) the zoom limit that kept the piece on screen (`minGreenZoom`) deleted with the zoom", () => {
    expect(code("input/follow_camera.ts")).toContain("const pitch = Math.max(-lim, Math.min(lim, ringPitch + mirroredPitchOffset(ringPitch, off.pitchRad)));");
    expect(code("input/green_box.ts")).not.toContain("minGreenZoom(");
  });
});
