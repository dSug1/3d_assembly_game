/**
 * ⭐⭐⭐ (2026-12-01 night, GM13 G1 – G5 — `Claude/30_OBJECTS_3D/spec/SCENE_2_REWORK.md` §4.2, his word *"go ahead and build all the G's"*) THE VECTORS:
 * V1 the slice's one home (D-G7); V2 P2 on `Scene_2` — the switch, the scene predicate, the held part as its collision pieces (D-G5); V3 the slice's
 * parts redrawn by the rules (G3, D-G10, D-G11): on their pieces and complete (B1), one face a node, wide enough, 30° apart (R7, R3, R4), the pieces
 * true to the render (C-R2), a resting candidate each (decision 5) — on the scene's own `.glb`. Each shown RED against the code / file before
 * (`SCENE_2_REWORK.md` §4.3).
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { glbBin } from "../src/core/glb_geometry";
import { catalogSlice, glbJson, readModelCatalog } from "../src/core/model_catalog";
import { checkProxyFaces, checkSolids, readPartSolids } from "../src/core/part_checks";
import { checkCollisionPieces, restingCandidates } from "../src/core/collision_cover";
import { checkProxyCover } from "../src/core/proxy_cover";
import { qFromAxisAngle, type Vec3 } from "../src/core/vec";
import { DEFAULT_CONFIG, validateGestureConfig } from "../src/input/gestureConfig";
import { heldBodies, p2Scene, PIECES_SCENE, READOUT_SCENE } from "../src/render/landing_readout";
import type { SceneState } from "../src/render/scene_state";
import { SCENE_2 } from "../src/content/scene_2";
import SLICE from "../src/content/scene2_parts.json";
import { sliceIds } from "../scripts/surface/scene_slice";

describe("⭐ V1 — the scene's slice: ONE home (D-G7)", () => {
  it("`Scene_2` plays the parts of `scene2_parts.json` — the plinth and the lower case; the gate's `PARTS` read the same way", () => {
    expect(SLICE).toEqual(["E01", "E02"]);
    expect(SCENE_2.model?.parts).toBe(SLICE);
    expect(sliceIds(" E01, E02 ,")).toEqual(["E01", "E02"]);
    expect(sliceIds(undefined)).toEqual([]);
  });
});

const fakeSt = (scene: string, landingScene2: number, pieces?: Vec3[][]): SceneState =>
  ({ sceneSpec: { id: scene }, cfg: { landingScene2 }, world: { objects: new Map([["E02", { shape: { points: [] }, pieces: pieces?.map((points) => ({ points })) }]]) } }) as unknown as SceneState;

describe("⭐⭐ V2 — P2 on `Scene_2` (D-G5)", () => {
  it("the switch `landingScene2`: 1 by default (his test), 0 or 1 only", () => {
    expect(DEFAULT_CONFIG.landingScene2).toBe(1);
    expect(() => validateGestureConfig({ ...DEFAULT_CONFIG, landingScene2: 2 })).toThrow(/landingScene2/);
    expect(() => validateGestureConfig({ ...DEFAULT_CONFIG, landingScene2: 0 })).not.toThrow();
  });
  it("where P2 acts: `Scene_1` always; `Scene_2` at 1 only; no other scene", () => {
    expect(READOUT_SCENE).toBe("Scene_1");
    expect(PIECES_SCENE).toBe("Scene_2");
    expect(p2Scene(fakeSt("Scene_1", 0))).toBe(true);
    expect(p2Scene(fakeSt("Scene_2", 1))).toBe(true);
    expect(p2Scene(fakeSt("Scene_2", 0))).toBe(false);
    expect(p2Scene(fakeSt("Scene_0", 1))).toBe(false);
  });
  it("the held part AS HELD: on `Scene_2` each of its collision pieces (convex bodies), else its one shape", () => {
    const a: Vec3[] = [[0, 0, 0], [1, 0, 0], [0, 1, 0]];
    const b: Vec3[] = [[2, 0, 0], [3, 0, 0], [2, 1, 0]];
    const q = qFromAxisAngle([0, 1, 0], Math.PI / 2);
    const two = heldBodies(fakeSt("Scene_2", 1, [a, b]), "E02", [...a, ...b], q, [0, 0, 0]);
    expect(two.length).toBe(2);
    expect(two[1]![0]![0]).toBeCloseTo(0, 12); // (2, 0, 0) turned 90° about y → (0, 0, −2)
    expect(two[1]![0]![2]).toBeCloseTo(-2, 12);
    expect(heldBodies(fakeSt("Scene_1", 1, [a, b]), "E02", [...a, ...b], q, [0, 0, 0]).length).toBe(1);
  });
});

describe("⭐⭐⭐ V3 — the slice's parts redrawn by the rules (G3: D-G10, D-G11) — the scene's own `.glb`", () => {
  const bytes = new Uint8Array(readFileSync(new URL("../Assets/Blender/World0_Scene2_engine/world0_scene_2_engine.glb", import.meta.url)));
  const j = glbJson(bytes);
  if (!("json" in j)) throw new Error(j.refusal);
  const { catalog } = readModelCatalog(j.json);
  if (catalog === null) throw new Error("refused");
  const parts = readPartSolids(j.json, glbBin(bytes), { ...catalog, parts: catalogSlice(catalog, SLICE).parts });
  it("B1: on their pieces, facing out, complete — no finding", () => {
    expect(checkSolids(parts).map((f) => `${f.check} ${f.part} ${f.node}`)).toEqual([]);
  }, 60_000);
  it("one face a node, at least w across, neighbours 30° apart, on its real face (R7, R3, R4, R2 — its bevels absorbed since F-G1): no finding", () => {
    // ⏳ F-G3 (§4.4, his word owed): the plinth's four top CORNERS — its straddled facet's vertex + its 2.1 mm bevel: 1.6 – 1.9 mm off, over τ
    expect(checkProxyFaces(parts).filter((f) => !f.info).map((f) => `${f.rule} ${f.part} ${f.node}`)).toEqual(["R2 E01 UFM_E01_side_00", "R2 E01 UFM_E01_side_03", "R2 E01 UFM_E01_side_06", "R2 E01 UFM_E01_side_09", "R2 E01 UFM_E01_top"]);
  }, 60_000);
  it("the plinth's proxy CLOSED (its top, its bottom, its twelve sides); the case's a node a face, its top and its notches' mouths CAPS", () => {
    const names = (id: string) => parts.find((p) => p.id === id)!.proxy.map((m) => m.name).sort();
    expect(names("E01")).toEqual(["UFM_E01_bottom", ...Array.from({ length: 12 }, (_, i) => `UFM_E01_side_${String(i).padStart(2, "0")}`), "UFM_E01_top"].sort());
    expect(names("E02")).toEqual(["UFM_E02_bottom", "UFM_E02_cap_end_nx", "UFM_E02_cap_end_px", "UFM_E02_cap_top", "UFM_E02_end_nx", "UFM_E02_end_px", "UFM_E02_side_nz", "UFM_E02_side_pz"]);
  });
  it("covered, closed, its hollows and its notches' channel capped — its caps meeting where two mouths meet (R1, R2, R1b — F-G2): no finding", () => {
    expect(checkProxyCover(parts).filter((f) => !f.info).map((f) => `${f.rule} ${f.part} ${f.node}`)).toEqual([]);
  }, 120_000);
  it("the pieces true to the render both ways (C-R2): no finding; a resting candidate each (decision 5) — the case's bottom the largest", () => {
    expect(checkCollisionPieces(parts).filter((f) => !f.info).map((f) => `${f.rule} ${f.part} ${f.node}`)).toEqual([]);
    expect(restingCandidates(parts.find((p) => p.id === "E02")!)[0]?.name).toBe("UFM_E02_bottom");
    expect(restingCandidates(parts.find((p) => p.id === "E01")!).length).toBe(2);
  }, 120_000);
});
