/**
 * ⭐⭐ (2026-11-13) BROWSING a scene's model before a part is in hand — the owner: "the player shall be able to move the center of the current orbit
 * towards the piece of his choice". ⛔⛔ (2026-12-01, GM13-G0b — `SCENE_2_REWORK.md` §4.1 D-S3, his word: *"remove the change of orbit center
 * (currently, when I press/left click and drag the orbit center moves)"*) the BROWSE GLIDE DELETED (its press, its frame, its state, its tunable):
 * its vectors went with it (the code and its vectors are at commit `d3e9ee84`); the glide's absence is pinned in `scene2_simplified.test.ts`.
 * ⭐ Kept: the set of the model's DRAWN meshes (`st.modelBrowse`), which the pick-up's meshes per part, the boot animation and the probes read.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("wired", () => {
  it("the model's drawn meshes (its render layer, its floor) still listed in `st.modelBrowse`", () => {
    const m = readFileSync(new URL("../src/render/model_import.ts", import.meta.url), "utf8");
    expect(m).toMatch(/for \(const m of byLayer\.get\("render"\)!\) st\.modelBrowse\.add\(m\);/);
    expect(m).toMatch(/if \(floorMesh !== undefined\) st\.modelBrowse\.add\(floorMesh\);/);
  });
});
