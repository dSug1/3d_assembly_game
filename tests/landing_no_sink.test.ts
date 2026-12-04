/**
 * ⭐⭐⭐ (2026-12-04, `SCENE_2_REWORK.md` §4.12 — the close-in re-study with the outward normal) P2 NEVER SINKS THE GIZMO INTO THE MATTER (`driveLevel`'s
 * floor = `columnTop`, the matter at the gizmo's own column): on a convex part P2's level equals the facet's plane only where the held piece's first
 * contact along the facet's normal lies ON that facet; where the piece overhangs a facet narrower than itself (a rounded corner's 27 mm facet under the
 * 360 mm case) the contact is on a NEIGHBOUR face, deeper, and that level put along THIS facet's normal drew the gizmo inside the part (13 → 49 mm on
 * `Scene_2`'s plinth) — the orbit pinned at the corner's column. RED on the code before it (no `columnTop`; `driveLevel` the sunk level) and on two
 * mutants (the floor ignored: NS1; the floor read from today's point instead of the column's matter: NS2's slot).
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { columnTop, driveLevel, heldPiece, heldReach, landingAxes, prepareLanding, preparePlaced, type ConvexPiece, type Landing } from "../src/core/landing_map";
import type { Quat, Vec3 } from "../src/core/vec";
import { planeAxes } from "../src/input/contact";
import { DEFAULT_CONFIG, validateGestureConfig } from "../src/input/gestureConfig";

const M = 0.001;
const S = Math.SQRT1_2;
const UP: Vec3 = [0, 1, 0];
const ID: Quat = [0, 0, 0, 1];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const axesOf = (n: Vec3) => {
  const [a, b] = planeAxes(n);
  return landingAxes(n, a, b, null);
};
/** a box as a convex piece (millimetres) */
const box = (id: string, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): ConvexPiece => {
  const points: Vec3[] = [];
  for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) points.push([x * M, y * M, z * M]);
  return { id, points };
};
/** a held box (millimetres), its reference its resting face's centre (its −y face's), held unturned */
const heldBox = (sx: number, sy: number, sz: number): Vec3[][] => {
  const local: Vec3[] = [];
  for (const x of [-sx / 2, sx / 2]) for (const y of [0, sy]) for (const z of [-sz / 2, sz / 2]) local.push([x * M, y * M, z * M]);
  return [heldPiece(local, ID, [0, 0, 0])];
};
const landAt = (placed: readonly ConvexPiece[], held: Vec3[][], n: Vec3, at: Vec3): Landing => {
  const prep = prepareLanding(placed, held, axesOf(n));
  return prep.landingAt(dot(at, prep.frame.u), dot(at, prep.frame.v));
};

/** a plinth 400 × 58 × 200 mm, its corner (+x, +z) cut by a 28 mm facet of normal (1, 0, 1)/√2 — convex */
const PLINTH: ConvexPiece = {
  id: "P",
  points: (() => {
    const out: Vec3[] = [];
    for (const y of [0, 58]) for (const [x, z] of [[-200, -100], [200, -100], [200, 80], [180, 100], [-200, 100]] as const) out.push([x * M, y * M, z * M]);
    return out;
  })(),
};

describe("⭐⭐⭐ NS1 — a facet narrower than the held piece: P2's contact on a NEIGHBOUR, deeper than the facet — the floor holds the gizmo on it", () => {
  const N: Vec3 = [S, 0, S];
  const PLANE = dot(N, [200 * M, 0, 80 * M]);
  const PLACE: Vec3 = [190 * M, 29 * M, 90 * M];
  const HELD = heldBox(360, 60, 100); // the case: long along x
  const l = landAt([PLINTH], HELD, N, PLACE);
  const reach = heldReach(HELD, N);
  it("the landing: the piece's −z face meets the plinth's +z side (z 100 mm) — its reference at n·(250, ·, 150) mm", () => {
    expect(l.kind).toBe("land");
    expect((l as { depth: number }).depth / M).toBeCloseTo(400 * S, 6);
  });
  it("the column's matter at the place: the corner facet's plane", () => {
    expect((columnTop(preparePlaced([PLINTH]), PLACE, N)! - PLANE) / M).toBeCloseTo(0, 6);
  });
  it("as built (no floor): the gizmo's level 77.8 mm INSIDE the facet's plane — the bug, kept at the switch's 0", () => {
    expect((PLANE - driveLevel(l, reach, PLANE, PLANE)) / M).toBeCloseTo(110 * S, 6);
  });
  it("⭐ the floor: the gizmo on the facet's plane — the surface it marks", () => {
    const floor = columnTop(preparePlaced([PLINTH]), PLACE, N)!;
    expect((driveLevel(l, reach, PLANE, PLANE, floor) - PLANE) / M).toBeCloseTo(0, 6);
  });
});

describe("⭐⭐ NS2 — the floor changes nothing where P2 is at or above the column's matter", () => {
  /** a U: its floor 20 mm thick, two walls up to 80 mm, the slot between them 80 mm wide (x −40 … 40) */
  const U = [box("U", -100, 100, 0, 20, -100, 100), box("U", -100, -40, 20, 80, -100, 100), box("U", 40, 100, 20, 80, -100, 100)];
  const OVER: Vec3 = [0, 80 * M, 0];
  const RIMS = 80 * M;
  it("a SLOT the piece FITS (Q10): P2 lands on its floor, the column's matter IS the floor — the floor, as built", () => {
    const held = heldBox(60, 40, 60);
    const l = landAt(U, held, UP, OVER);
    const floor = columnTop(preparePlaced(U), OVER, UP)!;
    expect(floor / M).toBeCloseTo(20, 6);
    expect(driveLevel(l, heldReach(held, UP), RIMS, RIMS, floor) / M).toBeCloseTo(20, 6);
    // ⛔ the mutant (the floor read from TODAY's point — the rims where a void is bridged): the drop into the slot lost
    expect(driveLevel(l, heldReach(held, UP), RIMS, RIMS, RIMS) / M).toBeCloseTo(80, 6);
  });
  it("a slot the piece does NOT fit: P2 on the rims, above the column's matter — the rims, as built", () => {
    const held = heldBox(100, 40, 60);
    const l = landAt(U, held, UP, OVER);
    expect(driveLevel(l, heldReach(held, UP), RIMS, RIMS, columnTop(preparePlaced(U), OVER, UP)!) / M).toBeCloseTo(80, 6);
  });
  it("a WALL (⑤ — a box 41 mm proud beside the place): P2 on its top, above the column's matter — as built", () => {
    const parts = [box("H", -200, 200, 0, 100, -100, 100), box("P", 0, 60, 100, 141, -40, 40)];
    const at: Vec3 = [-10 * M, 100 * M, 0];
    const held = heldBox(41.3, 48, 45);
    const l = landAt(parts, held, UP, at);
    const floor = columnTop(preparePlaced(parts), at, UP)!;
    expect(floor / M).toBeCloseTo(100, 6);
    expect(driveLevel(l, heldReach(held, UP), 0.1, 0.1, floor) / M).toBeCloseTo(141, 6);
  });
  it("no part on the column: none (no floor); nothing / inside / uncovered: as built", () => {
    expect(columnTop(preparePlaced([PLINTH]), [500 * M, 0, 0], UP)).toBeNull();
    expect(driveLevel({ kind: "nothing" }, 0.05, 0.4, 0.2, 0.3)).toBe(0.4);
    expect(driveLevel({ kind: "inside", part: "A" }, 0.05, 0.4, 0.2, 0.3)).toBe(0.2);
    expect(driveLevel({ kind: "uncovered" }, 0.05, 0.4, 0.2, 0.3)).toBe(0.2);
  });
  it("the default floor (−∞) is the level as built, bit for bit", () => {
    const l: Landing = { kind: "land", depth: 0.3, part: "A" };
    expect(driveLevel(l, 0.05, 0.4, 0.2)).toBe(0.3 - 0.05);
  });
});

describe("⭐⭐ NS3 — the switch `landingNoSink` and its wiring", () => {
  it("default 1 (Scene_2 only — `Scene_1`'s closed orbit untouched); 0, 1, 2 valid, anything else refused", () => {
    expect(DEFAULT_CONFIG.landingNoSink).toBe(1);
    for (const k of [0, 1, 2]) expect(() => validateGestureConfig({ ...DEFAULT_CONFIG, landingNoSink: k })).not.toThrow();
    for (const k of [-1, 3, 0.5]) expect(() => validateGestureConfig({ ...DEFAULT_CONFIG, landingNoSink: k })).toThrow();
  });
  it("decided in one place (`noSinkHere`: `Scene_2` at 1, every P2 scene at 2), the gizmo's level reads the column's floor, the lines' key the switch", () => {
    const drive = readFileSync("src/render/landing_drive.ts", "utf8");
    expect(drive).toMatch(/export function noSinkHere\(st: SceneState\): boolean \{\n {2}const k = st\.cfg\.landingNoSink;\n {2}return k === 2 \|\| \(k === 1 && st\.sceneSpec\.id === PIECES_SCENE\);/);
    expect(drive).toMatch(/s\.pp = noSinkHere\(st\) \? placedOf\(parts\) : null;/);
    expect(drive).toMatch(/return col === null \? \{ landing, reach: e\.reach \} : \{ landing, reach: e\.reach, floor: col \};/);
    expect(drive).toMatch(/\$\{s\.pp !== null \? "\|NS" : ""\}/);
    const wiring = readFileSync("src/render/assembly_wiring.ts", "utf8");
    expect(wiring).toMatch(/driveLevel\(d\.landing, d\.reach, level\(sf\), today, d\.floor\)/);
  });
});
