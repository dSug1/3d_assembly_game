/**
 * ⭐⭐ (2026-12-02, his report on `Scene_2`: *"during the orbit of the piece, if the orbit keeps long enough, at one point the perspective of the piece
 * switches to another type of perspective"* — `Claude/30_OBJECTS_3D/spec/SCENE_2_REWORK.md` §4.7) A TRANSPARENT MESH'S TRIANGLES BACK TO FRONT.
 *
 * The glass blends without writing depth: what is drawn LAST lies on top. Drawn in the file's order, a far wall drawn after a near one shows in front of
 * it — the box reads inside out (the Necker cube), and the reading flips as the view or the piece turns. Sorted farthest first from the eye (each
 * triangle by its centroid, in the mesh's OWN frame — the eye brought into it), every wall lies over the walls behind it, whatever the view.
 *
 * Pure: the positions (x, y, z per vertex) and the triangles (three indices each) in, the triangles reordered out (a NEW array; ties keep the file's
 * order). Engine-free (`tests/boundary.test.ts`).
 */
import type { Vec3 } from "./vec";

/** the triangles of `indices` (three a triangle) reordered FARTHEST FIRST from `eye` by their centroids — the mesh's frame; ties in the given order */
export function backToFront(positions: ArrayLike<number>, indices: ArrayLike<number>, eye: Vec3): Uint32Array {
  const n = Math.floor(indices.length / 3);
  const d = new Float64Array(n);
  const order = new Uint32Array(n);
  for (let t = 0; t < n; t++) {
    let x = 0, y = 0, z = 0;
    for (let k = 0; k < 3; k++) {
      const v = indices[3 * t + k]! * 3;
      x += positions[v]!;
      y += positions[v + 1]!;
      z += positions[v + 2]!;
    }
    const dx = x / 3 - eye[0], dy = y / 3 - eye[1], dz = z / 3 - eye[2];
    d[t] = dx * dx + dy * dy + dz * dz;
    order[t] = t;
  }
  order.sort((a, b) => d[b]! - d[a]! || a - b);
  const out = new Uint32Array(3 * n);
  for (let s = 0; s < n; s++) for (let k = 0; k < 3; k++) out[3 * s + k] = indices[3 * order[s]! + k]!;
  return out;
}
