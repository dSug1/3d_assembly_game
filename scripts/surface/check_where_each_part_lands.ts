// ⭐⭐ WHERE CAN EACH PART LAND? — checks B3 and B5 of ORBIT_SURFACE.md §7bis.3 on the game's side, for ANY scene's exported .glb
// (ORBIT_SURFACE_PART_CHECKS.md §14 – §15, decided 2026-11-24). At each stage of the plan (the frozen parts first, then each part in its `step`), the
// part placed next held AS HELD — its resting face against each exposed face of the placed parts, both turns — and the game's own landing map (P2)
// read over each face: LANDABLE where the piece rests on it within the fit. B5: every exposed face that is NO PLACE, with its reason (capped, frozen,
// below the face map's share, under an overhang, closed for the piece). ⭐ INFORMATION (his Q3): exit 0 when read, until the playability brief
// names the faces a later part needs. NOTHING of the game is changed.
// Usage:  npx vite-node scripts/surface/check_where_each_part_lands.ts -- <scene.glb>        exit 0: read · 2: no file / not read
import { readFileSync } from "node:fs";
import { glbBin, partGeometry, type Placement } from "../../src/core/glb_geometry";
import { landingPerStage } from "../../src/core/landing_per_stage";
import { glbJson, readModelCatalog } from "../../src/core/model_catalog";
import { sliced } from "./scene_slice";
import { readPartSolids } from "../../src/core/part_checks";
import type { FaceMap } from "../../src/input/face_map";
import { facetsNearShare, facetTowardGoal, gameFaceMap, inFaceMapOf } from "../../src/input/face_map_membership";
import { B6_SHARE_MARGIN, B6_SIZE_MARGIN_MM, type StageFace } from "../../src/core/landing_per_stage";
import { wayIn } from "./check_parts_reach_their_seat_way";

const file = process.argv.slice(2).find((a) => a.endsWith(".glb")) ?? process.env["GLB"];
if (file === undefined) {
  console.log("usage: npx vite-node scripts/surface/check_where_each_part_lands.ts -- <scene.glb>");
  process.exit(2);
}
let bytes: Uint8Array;
try {
  bytes = new Uint8Array(readFileSync(file));
} catch (e) {
  console.log(`NOT READ: ${String(e)}`);
  process.exit(2);
}
const j = glbJson(bytes);
if (!("json" in j)) {
  console.log(`NOT READ: ${j.refusal}`);
  process.exit(2);
}
const { catalog: whole, refusals } = readModelCatalog(j.json);
if (whole === null) {
  console.log(`REFUSED by the game's reader:\n  ${refusals.join("\n  ")}`);
  process.exit(2);
}
const catalog = sliced(whole); // ⭐ (GM13 D-G7) the scene's slice (`PARTS`), as the game reads it
const t0 = performance.now();
const parts = readPartSolids(j.json, glbBin(bytes), catalog);
const mm = catalog.unitM * 1000;
const goals = new Map<string, Placement>(partGeometry(j.json, glbBin(bytes), catalog).map((g) => [g.id, { position: [g.goal.position[0] * mm, g.goal.position[1] * mm, g.goal.position[2] * mm], rotation: g.goal.rotation }]));
const frozen = new Set(catalog.parts.filter((p) => p.frozen).map((p) => p.id));
const maps = new Map<string, FaceMap | null>();
const facesAt = new Map<string, readonly StageFace[]>();
// ⭐ (2026-12-01, GM13 D-G1 — SCENE_2_REWORK.md §4.2) the game leaves NO part of a model out of its face map (an anchor's faces are places: its parts
// carry no `frozen` in the game); `frozen` orders the stages only (the anchors placed first)
const leftOut = new Set<string>();
const stages = landingPerStage(parts, goals, frozen, {
  inFaceMap: (faces, placed) => {
    const m = gameFaceMap(faces, leftOut);
    maps.set(placed.join("+"), m);
    facesAt.set(placed.join("+"), faces);
    return inFaceMapOf(m, faces, leftOut);
  },
});
const total = (performance.now() - t0) / 1000;
console.log(`B3 / B5 on ${file}: ${stages.length} stages, ${total.toFixed(1)} s — INFORMATION (ORBIT_SURFACE_PART_CHECKS.md §14 Q3: no pass rule until the playability brief)`);
const counts = new Map<string, number>();
for (const s of stages) {
  if (s.resting === null) {
    console.log(`  stage ${s.placed.length + 1}: ${s.held} — NO ORIENTATION (no resting proxy, no resting candidate): not read`);
    continue;
  }
  const places = s.faces.filter((f) => f.reason === null);
  const area = (fs: typeof s.faces) => fs.reduce((a, f) => a + f.areaMm2, 0);
  const by = new Map<string, typeof s.faces>();
  for (const f of s.faces) if (f.reason !== null) by.set(f.reason, [...(by.get(f.reason) ?? []), f]);
  const reasons = [...by.entries()].map(([r, fs]) => `${r} ${fs.length} (${(area(fs) / 100).toFixed(0)} cm²)`).join(", ");
  const below = s.faces.reduce((a, f) => a + f.below, 0);
  console.log(`  stage ${s.placed.length + 1}: ${s.held} resting on ${s.resting}, over ${s.faces.length} exposed faces — PLACES ${places.length} (${(area(places) / 100).toFixed(0)} cm²; landable ${s.faces.filter((f) => f.landable).length}); no place: ${reasons || "none"}${below > 0 ? `; ${below} samples fall BELOW their face (no solid under the proxy)` : ""} — ${(s.ms / 1000).toFixed(1)} s`);
  for (const [r, fs] of by) counts.set(r, (counts.get(r) ?? 0) + fs.length);
}
// ⭐⭐ (S8 — ORBIT_SURFACE_PART_CHECKS.md §17, B4's second half, PROPOSED reading) DOES ITS WAY IN START AT A PLACE? — the way in the reach check reads
// (`check_parts_reach_their_seat_way.ts`), its withdrawal against the stage's face map: a real facet within the merge angle of it, over the goal
const byCat = new Map(catalog.parts.map((p) => [p.id, p] as const));
const noStart: string[] = [];
console.log("B4 — does each part's way in start at a place? (a real facet of the stage's face map within 20° of its withdrawal, over its seat — information)");
for (const s of stages) {
  const part = byCat.get(s.held)!;
  const placedParts = s.placed.map((id) => byCat.get(id)!);
  const ghosts = catalog.parts.flatMap((host) => host.ghosts.filter((g) => g.forPart === part.id).map((g) => ({ g, host: host.id })));
  const way = wayIn(part, placedParts, ghosts, undefined, mm);
  const map = maps.get(s.placed.join("+")) ?? null;
  const reads = way.markers.map((m) => {
    const w: [number, number, number] = [-m.normal[0], -m.normal[1], -m.normal[2]];
    const f = facetTowardGoal(map, w, [m.position[0] * mm, m.position[1] * mm, m.position[2] * mm]);
    return { m: m.node, w, f };
  });
  const ok = reads.some((r) => r.f !== null && r.f.outMm === 0);
  if (!ok) noStart.push(s.held);
  const fmt = (v: readonly number[]) => `(${v.map((x) => (Math.abs(x) < 5e-4 ? 0 : x).toFixed(2)).join(", ")})`;
  console.log(`  ${s.held} (way in: ${way.how}): ${reads.length === 0 ? "no way in named — not read" : reads.map((r) => `${r.m} withdrawal ${fmt(r.w)} ${r.f === null ? "starts at NO place (no real facet within 20° of it)" : r.f.outMm === 0 ? `starts on the facet ${fmt(r.f.n)} (${r.f.deg.toFixed(1)}°)` : `starts at NO place (the nearest facet within 20°, ${fmt(r.f.n)}, misses its seat by ${r.f.outMm.toFixed(1)} mm)`}`).join("; ")}`);
}
// ⭐⭐ (S9 — ORBIT_SURFACE_PART_CHECKS.md §18, B6's margins, PROPOSED) a FEATURE AT A THRESHOLD: a face the piece fits by less than the margin, or is
// held out of by less (B3 read with the piece grown / shrunk in the face's plane — exact for a box's footprint); a facet near the face map's share
console.log(`B6 — at a threshold (the size margin ${B6_SIZE_MARGIN_MM} mm, the share's ±${B6_SHARE_MARGIN} — PROPOSED; information):`);
let atSize = 0, atShare = 0;
for (const s of stages) {
  const th = s.faces.filter((f) => f.threshold !== null);
  const near = facesAt.has(s.placed.join("+")) ? facetsNearShare(facesAt.get(s.placed.join("+"))!, frozen) : { below: [], above: [] };
  atSize += th.length;
  atShare += near.below.length + near.above.length;
  if (th.length === 0 && near.below.length === 0 && near.above.length === 0) continue;
  const fmtN = (v: readonly number[]) => `(${v.map((x) => (Math.abs(x) < 5e-4 ? 0 : x).toFixed(2)).join(", ")})`;
  console.log(`  stage ${s.placed.length + 1} (${s.held}): ${[...th.map((f) => `${f.part} ${f.node} ${fmtN(f.n)} — ${f.threshold}`), ...near.below.map((k) => `the facet ${fmtN(k.n)} JUST BELOW the share (${k.share.toFixed(2)})`), ...near.above.map((k) => `the facet ${fmtN(k.n)} JUST ABOVE the share (${k.share.toFixed(2)})`)].join("; ")}`);
}
console.log(`VERDICT: READ (information) — B6 at a threshold: ${atSize} face(s) by the size, ${atShare} facet(s) by the share; no place by reason over the stages: ${[...counts.entries()].map(([r, n]) => `${r} ${n}`).join(", ") || "none"}; a way in starting at no place: ${noStart.join(" ") || "none"}`);
process.exit(0);
