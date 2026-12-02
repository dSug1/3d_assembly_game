/**
 * ⭐⭐ (2026-12-01, his reports on `Scene_2`'s held case — `Claude/20_GAME_RULES/spec/SCENE_WORKFLOW.md` §10.3 C6, C7) THE SOURCE PINS of two fixes the
 * render alone shows (the live checks: `scripts/probes/zone_probe.mjs` `s2face` — the case keeps its glass, a tap rests the tapped face). Each RED
 * against the code before (`SCENE_2_REWORK.md` §4.4).
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const src = (f: string) => readFileSync(new URL(`../src/render/${f}`, import.meta.url), "utf8");

describe("⭐ C6 — a scene's slice disposes the other parts, NEVER a material they share with a kept part (his 'faces render black')", () => {
  const s = src("model_import.ts");
  it("the parts outside the slice disposed WITHOUT their materials; a material no kept mesh uses disposed after", () => {
    expect(s).not.toMatch(/getTransformNodeByName\(p\.node\)\?\.dispose\(false, true\)/);
    expect(s).toMatch(/node\.dispose\(false, false\)/);
    expect(s).toMatch(/if \(!scene\.meshes\.some\(\(m\) => m\.material === mat\)\) mat\.dispose\(false, false\)/);
  });
});

describe("⭐ C9 (2026-12-02, his report: a double tap on a face turned the piece TWICE) — the second tap of a double tap selects nothing", () => {
  const s = src("model_bodies_wiring.ts");
  it("the tap recorded (`taps.record`); a DOUBLE_TAP's second tap sets no face — the first's face rests at once", () => {
    expect(s).toMatch(/const kind = this\.taps\.record\(\{ x: pr\.x, y: pr\.y, t: pr\.t \}, now\);/);
    expect(s).toMatch(/if \(kind !== "DOUBLE_TAP" && pr\.heldFace !== null\) this\.single = \{ faceId: pr\.heldFace, due: now \};/);
    expect(s).not.toMatch(/^\s*if \(pr\.heldFace !== null\) this\.single = \{ faceId: pr\.heldFace, due: now \};/m);
  });
});

describe("⭐ C7 — the tap on a held .glb part reads the TRIANGLE's normal, turned to the camera (his 'double tap … not working on the case')", () => {
  const s = src("model_bodies_wiring.ts");
  it("`getNormal(true, false)` — the proxy mesh carries no vertex normals; the normal turned against the ray (its winding unknown)", () => {
    expect(s).not.toMatch(/info\.getNormal\(true\);/);
    expect(s).toMatch(/const n = info\.getNormal\(true, false\);/);
    expect(s).toMatch(/if \(n\.x \* ray\.direction\.x \+ n\.y \* ray\.direction\.y \+ n\.z \* ray\.direction\.z > 0\) n\.scaleInPlace\(-1\);/);
  });
});
