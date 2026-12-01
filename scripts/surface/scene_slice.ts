// ⭐ (2026-12-01, GM13 D-G7 — Claude/30_OBJECTS_3D/spec/SCENE_2_REWORK.md §4.2) THE SCENE'S SLICE for the export gate's checks: `PARTS` (a comma list —
// set by `check_scene.ts --parts …` or by the build script through `scene_gate.run_gate(…, parts=…)`) → the catalogue AS THE GAME SLICES IT
// (`catalogSlice`: the parts named, the anchor among them) — the checks read what the game reads. Unset: the whole file. A refused slice: NOT READ (exit 2).
import { catalogSlice, type ModelCatalog } from "../../src/core/model_catalog";

/** the slice's ids from `PARTS` (empty: none — the whole file) */
export function sliceIds(raw: string | undefined): string[] {
  return (raw ?? "").split(",").map((s) => s.trim()).filter((s) => s !== "");
}

/** ⭐ the catalogue cut to the scene's slice (`PARTS`), or the whole file; exits 2 on a refused slice */
export function sliced(catalog: ModelCatalog): ModelCatalog {
  const ids = sliceIds(process.env["PARTS"]);
  if (ids.length === 0) return catalog;
  const { parts, refusals } = catalogSlice(catalog, ids);
  if (refusals.length > 0) {
    console.log(`NOT READ — the scene's slice ${ids.join(", ")}: ${refusals.join("; ")}`);
    process.exit(2);
  }
  console.log(`the scene's slice (PARTS): ${parts.map((p) => p.id).join(", ")} — of the file's ${catalog.parts.length} parts`);
  return { ...catalog, parts };
}
