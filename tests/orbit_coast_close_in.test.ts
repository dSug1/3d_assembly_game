/**
 * ⭐⭐ (2026-12-02 night, `Scene_2`'s walks — `Claude/30_OBJECTS_3D/spec/SCENE_2_REWORK.md` §4.7, `scripts/probes/s2_walks.mjs`) THE COAST GOES ON AT THE
 * FINGER'S PACE: the orbit's inertia records the pitch's travel × the close-in gain `kd`, as the step applied (the yaw recorded IS the step applied).
 * ⛔ Recorded without it, the pitch coasted at the far pace after the finger lifted: close in on `Scene_2`'s top, 0.7 mm a frame under the finger, then
 * 42 – 81 mm a frame — the gizmo flew across the top. The source pin (the render's wiring; the walks measure it) — RED against the code before.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

describe("⭐ the orbit's coast close in — the pitch recorded × the close-in gain", () => {
  const s = readFileSync(new URL("../src/render/pointer_wiring.ts", import.meta.url), "utf8");
  it("`orbitInertia.record(…, travel.du * kd)` — never the pitch's far travel", () => {
    expect(s).toMatch(/st\.orbitInertia\.record\(s\.t, st\.orbit\.yaw - yaw0, travel\.du \* kd\);/);
    expect(s).not.toMatch(/st\.orbitInertia\.record\(s\.t, st\.orbit\.yaw - yaw0, travel\.du\);/);
  });
});
