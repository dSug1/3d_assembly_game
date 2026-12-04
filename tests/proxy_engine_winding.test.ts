/**
 * ⭐⭐ (2026-12-03, his question on `Scene_2`: *"why I cannot always see the green and red contours? … the red contour on the top face … only when the
 * camera is close to the level of the top face"* — `Claude/30_OBJECTS_3D/spec/SCENE_2_REWORK.md` §4.9, `Claude/20_GAME_RULES/spec/SCENE_WORKFLOW.md`
 * §10.3 C15) A `.glb` PART'S PROXY HANDED TO THE ENGINE IN THE ENGINE'S WINDING: a ray from outside reads the OUTWARD normal. The proxy as the core
 * keeps it (`bodyFrame`: outward by `cross(b − a, c − a)`) read INWARD through Babylon's picking — every cast on `Scene_2` had the normal inside: the
 * section lines lifted into the part, hidden by its own surface. RED against the code before (the core's order handed over as it was).
 */
import { describe, expect, it } from "vitest";
import { NullEngine } from "@babylonjs/core/Engines/nullEngine";
import { Scene } from "@babylonjs/core/scene";
import { Ray } from "@babylonjs/core/Culling/ray";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { bodyFrame } from "../src/core/model_bodies";
import { proxyMesh } from "../src/render/model_bodies_wiring";
import type { Vec3 } from "../src/core/vec";

/** A box in the SCENE frame (glTF, right-handed), its triangles counter-clockwise seen from outside — as the exporter writes them. */
function gltfBox(): { positions: Vec3[]; indices: number[] } {
  const P: Vec3[] = [[-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1], [-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]];
  const quads = [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]];
  const indices: number[] = [];
  for (const [a, b, c, d] of quads) indices.push(a!, b!, c!, a!, c!, d!);
  // check: outward in the right-handed sense (cross(b − a, c − a) away from the centre)
  return { positions: P, indices };
}

function castNormal(dir: Vec3, from: Vec3): Vector3 {
  const f = bodyFrame("box", { rotation: [1, 0, 0, 0], position: [0, 0, 0] }, [], gltfBox(), 0.1);
  const m = proxyMesh("box", f.faces, new Scene(new NullEngine()));
  m.computeWorldMatrix(true);
  const info = new Ray(new Vector3(...from), new Vector3(...dir), 10).intersectsMesh(m, false);
  expect(info.hit).toBe(true);
  return info.getNormal(true, false)!;
}

describe("⭐ C15 — a ray from OUTSIDE a .glb part's proxy reads its OUTWARD normal (his 'red contour seen only from the top face's level')", () => {
  it("from above onto the top: the normal UP (the section lines lifted off the top, never into it)", () => {
    const n = castNormal([0, -1, 0], [0, 1, 0]);
    expect(n.y).toBeCloseTo(1, 9);
  });
  it("from the side onto a wall: the normal toward the ray's origin", () => {
    const n = castNormal([1, 0, 0], [-1, 0, 0]);
    expect(n.x).toBeCloseTo(-1, 9);
  });
  it("from below onto the bottom: the normal DOWN", () => {
    const n = castNormal([0, 1, 0], [0, -1, 0]);
    expect(n.y).toBeCloseTo(-1, 9);
  });
});
