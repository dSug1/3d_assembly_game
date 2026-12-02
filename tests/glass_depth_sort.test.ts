/**
 * ⭐⭐ (2026-12-02, his report on `Scene_2`: the held case read inside out as it turned — `Claude/30_OBJECTS_3D/spec/SCENE_2_REWORK.md` §4.7,
 * `SCENE_WORKFLOW.md` §10.3 C8, `PART_AUTHORING.md` §6.4 D15) THE GLASS DRAWN BACK TO FRONT, and ONE primitive a glass part. Each RED against the code
 * and the file before.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { backToFront } from "../src/core/depth_sort";
import { glbJson } from "../src/core/model_catalog";

/** an open box's two walls (x = 0 and x = 10, each two triangles) — the NEAR one first in the file, as an export may put it */
const pos = [0, 0, 0, 0, 10, 0, 0, 10, 10, 0, 0, 10, 10, 0, 0, 10, 10, 0, 10, 10, 10, 10, 0, 10];
const idx = [0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7];

describe("⭐ C8 — a transparent mesh's triangles FARTHEST FIRST from the eye (`core/depth_sort.ts`)", () => {
  it("the eye at x = −20: the far wall (x = 10) drawn first, the near wall last — over it", () => {
    expect([...backToFront(pos, idx, [-20, 5, 5])]).toEqual([4, 5, 6, 4, 6, 7, 0, 1, 2, 0, 2, 3]);
  });
  it("the eye moved to x = +30: the order turns — the other wall now drawn last", () => {
    expect([...backToFront(pos, idx, [30, 5, 5])]).toEqual([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
  });
  it("every triangle kept, each whole (its three indices together); ties in the given order", () => {
    const out = [...backToFront(pos, idx, [5, 5, 5])]; // the eye between the walls: every centroid at the same distance two by two
    expect(out.length).toBe(12);
    const tris = (a: number[]) => [0, 1, 2, 3].map((t) => a.slice(3 * t, 3 * t + 3).join(",")).sort();
    expect(tris(out)).toEqual(tris(idx));
  });
});

describe("⭐ D15 — ONE primitive a material in every mesh of `Scene_2`'s file (the glass a primitive a part: no submesh order flipping)", () => {
  it("no mesh holds two primitives of the same material", () => {
    const bytes = new Uint8Array(readFileSync(new URL("../Assets/Blender/World0_Scene2_engine/world0_scene_2_engine.glb", import.meta.url)));
    const j = glbJson(bytes);
    if (!("json" in j)) throw new Error(j.refusal);
    const meshes = (j.json as { meshes: { name: string; primitives: { material?: number }[] }[] }).meshes;
    const split = meshes.filter((m) => new Set(m.primitives.map((p) => p.material)).size < m.primitives.length).map((m) => `${m.name} ×${m.primitives.length}`);
    expect(split).toEqual([]);
  });
});
