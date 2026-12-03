/**
 * ⭐⭐ (2026-12-03, his report on `Scene_2`: *"when the case is seated, the camera moves strangely to a tilted view"* —
 * `Claude/30_OBJECTS_3D/spec/SCENE_2_REWORK.md` §4.8, `Claude/20_GAME_RULES/spec/SCENE_WORKFLOW.md` §10.3 C14) THE SCENE ORBIT OWNS ITS UP.
 * The piece orbit writes the camera's up (the picture's: over a level face, looking down, it lies HORIZONTAL); after a seat (or a put-down) the
 * camera blends to the scene orbit — whose writer, `applyCamera`, set the position and the target but NEVER the up: the blend read its goal's up off
 * the camera (the piece orbit's, unchanged) and the scene orbit kept it — the view rolled for the rest of the level. RED against the code before.
 */
import { describe, expect, it } from "vitest";
import { NullEngine } from "@babylonjs/core/Engines/nullEngine";
import { Scene } from "@babylonjs/core/scene";
import { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { DEFAULT_CONFIG } from "../src/input/gestureConfig";
import { OrbitController } from "../src/input";
import { applyCamera } from "../src/render/camera_rig";
import type { SceneState } from "../src/render/scene_state";

function sceneOrbitState(up: Vector3) {
  const scene = new Scene(new NullEngine());
  const camera = new ArcRotateCamera("c", 0, 1, 2, Vector3.Zero(), scene);
  camera.upVector = up;
  const st = { orbit: new OrbitController(DEFAULT_CONFIG, 0.7, 0.69), demoCameraScale: 1, cfg: DEFAULT_CONFIG, greenBox: null, orbitCentreM: new Vector3(0, 0.07, 0), camera };
  return { st: st as unknown as SceneState, camera };
}

describe("⭐ C14 — the scene orbit writes the WORLD's up: no piece orbit's up left on the camera (his 'tilted view' after the seat)", () => {
  it("a horizontal up left by the piece orbit (looking down on the plinth's top) → the scene orbit's camera upright", () => {
    const { st, camera } = sceneOrbitState(new Vector3(0.6, 0, -0.8));
    applyCamera(st);
    expect(camera.upVector.x).toBeCloseTo(0, 12);
    expect(camera.upVector.y).toBeCloseTo(1, 12);
    expect(camera.upVector.z).toBeCloseTo(0, 12);
  });

  it("a slanted up → upright; the position and the target the rig's as before", () => {
    const { st, camera } = sceneOrbitState(new Vector3(0.3, 0.9, 0.2).normalize());
    applyCamera(st);
    expect([camera.upVector.x, camera.upVector.y, camera.upVector.z]).toEqual([0, 1, 0]);
    const t = camera.getTarget();
    expect([t.x, t.y, t.z].map((x) => +x.toFixed(9))).toEqual([0, 0.07, 0]);
  });

  it("⭐ control: an up already the world's is left as it is (the same object — the scenes that never left it unchanged)", () => {
    const { st, camera } = sceneOrbitState(new Vector3(0, 1, 0));
    const before = camera.upVector;
    applyCamera(st);
    expect(camera.upVector).toBe(before);
  });
});
