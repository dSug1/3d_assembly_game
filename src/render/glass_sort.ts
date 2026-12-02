/**
 * ⭐⭐ (2026-12-02, his report on `Scene_2` — `Claude/30_OBJECTS_3D/spec/SCENE_2_REWORK.md` §4.7, `SCENE_WORKFLOW.md` §10.3 C8) THE GLASS DRAWN BACK TO
 * FRONT: each transparent model mesh (its material's alpha under 1) keeps its triangles sorted FARTHEST FIRST from the camera (`core/depth_sort.ts`),
 * re-sorted when the camera or the mesh moves (the held piece turning, the orbit). ⛔ Drawn in the file's order, the glass read inside out from half the
 * views, and flipped as the piece turned.
 *
 * Drawing only — the game's state never reads it (the replays unchanged). A mesh of SEVERAL submeshes is left as it is (its index ranges are the
 * submeshes'): the export makes one primitive a material (`build_engine.py` — D15), so a glass part is one.
 */
import type { AbstractMesh } from "@babylonjs/core/Meshes/abstractMesh";
import type { Mesh } from "@babylonjs/core/Meshes/mesh";
import { Matrix, Vector3 } from "@babylonjs/core/Maths/math.vector";
import { backToFront } from "../core/depth_sort";
import type { Vec3 } from "../core/vec";
import type { SceneState } from "./scene_state";

/** the eye's move in the mesh's frame under which the last order stands (metres) */
const RESORT_M = 1e-4;

/** ⭐ installs the sort on `meshes`' transparent ones; returns how many are sorted */
export function sortGlass(st: SceneState, meshes: readonly AbstractMesh[]): number {
  const glass: { m: Mesh; pos: ArrayLike<number>; idx: Uint32Array; last: Vec3 | null }[] = [];
  for (const am of meshes) {
    const mat = am.material as { alpha?: number } | null;
    if (mat === null || mat.alpha === undefined || !(mat.alpha < 1)) continue;
    const m = am as Mesh;
    if (typeof m.updateIndices !== "function" || m.subMeshes?.length !== 1) continue;
    const pos = m.getVerticesData("position");
    const ind = m.getIndices();
    if (pos === null || ind === null || ind.length < 6) continue;
    const idx = Uint32Array.from(ind);
    m.setIndices(idx, null, true); // ⭐ updatable, 32-bit
    glass.push({ m, pos, idx, last: null });
  }
  if (glass.length === 0) return 0;
  const inv = new Matrix();
  const eye = new Vector3();
  const obs = st.scene.onBeforeRenderObservable.add(() => {
    let live = 0;
    for (const g of glass) {
      if (g.m.isDisposed()) continue;
      live++;
      g.m.getWorldMatrix().invertToRef(inv);
      Vector3.TransformCoordinatesToRef(st.camera.globalPosition, inv, eye);
      const l = g.last;
      if (l !== null && Math.abs(eye.x - l[0]) + Math.abs(eye.y - l[1]) + Math.abs(eye.z - l[2]) < RESORT_M) continue;
      g.last = [eye.x, eye.y, eye.z];
      g.m.updateIndices(backToFront(g.pos, g.idx, g.last));
    }
    if (live === 0) st.scene.onBeforeRenderObservable.remove(obs);
  });
  return glass.length;
}
