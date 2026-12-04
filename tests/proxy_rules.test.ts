/**
 * ⭐⭐⭐ (2026-11-23, S6 — `30_OBJECTS_3D/spec/PROXY_AND_COLLISION_RULES.md` §7.3, his decisions; packet 1) THE PROXY'S OWN RULES — R7 one planar face a
 * node, R3 no travelled face under 10 mm (a riser apart), R4 neighbours one face or ≥ 30° apart and no face within 15° of 45° of elevation, R2 a
 * planar face ON its flat real face (0.25 mm) and a curve's facet within ±30° of it; the virtual faces (a resting proxy, a cap) exempt.
 * V1 his three shapes as CLEAN reference parts (a shaft — a hexagon face up over a round render; a hollow case — its pocket capped; a chamfered
 * hull) pass; V2 one planted defect each reads exactly its rule; V3 `Scene_2`'s report pinned. Each RED on its mutant first (§9).
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { glbBin, partGeometry, type Placement } from "../src/core/glb_geometry";
import { glbJson, readModelCatalog } from "../src/core/model_catalog";
import { checkProxyFaces, readPartSolids, type PartMesh, type PartSolids } from "../src/core/part_checks";
import type { Vec3 } from "../src/core/vec";
import { at0, face, hollowCase, hull, mesh, part, pocketBox, prismFaces, shaft } from "./helpers/proxy_shapes";

const rules = (p: PartSolids, goals?: ReadonlyMap<string, Placement>) => checkProxyFaces([p], goals).map((f) => f.rule + (f.info ? "(info)" : ""));

describe("⭐⭐⭐ V1 — his three shapes, CLEAN: every rule passes", () => {
  it("a shaft — a HEXAGON, a face up, over its round render (its facets within ±30° of the curve, their sagitta exempt; no face near 45°)", () => {
    expect(rules(shaft(6), at0("S"))).toEqual([]);
  });
  it("a hollow case — its pocket CAPPED (the cap virtual: no fidelity, no split with the ring around it)", () => expect(rules(hollowCase(), at0("C"))).toEqual([]));
  it("a chamfered hull — faces 30° and 60° apart, its chamfers at 60° of elevation", () => expect(rules(hull(), at0("H"))).toEqual([]));
});

describe("⭐⭐⭐ V2 — one planted defect each reads exactly its rule", () => {
  it("R7 — two of the shaft's faces in ONE node (not one planar face)", () => {
    const p = shaft(6);
    const two = mesh("UFM_S_two", [p.proxy[0]!, p.proxy[1]!]);
    expect(rules({ ...p, proxy: [two, ...p.proxy.slice(2)] })).toEqual(["R7"]);
  });
  it("R7 — the hull's top split into two coplanar nodes (one face in two)", () => {
    const p = hull();
    const top = p.proxy.find((f) => f.points.length > 0 && f.triangles.every((t) => t.every((i) => f.points[i]![1] > 79.999)))!;
    const halves = top.triangles.map((t, k): PartMesh => ({ name: `UFM_H_top${k}`, points: top.points, triangles: [t] }));
    expect(rules({ ...p, proxy: [...p.proxy.filter((f) => f !== top), ...halves] })).toEqual(["R7"]);
  });
  it("R3 — a chamfer 6 mm across (under 10 mm, between faces that are not parallel: no riser)", () => {
    expect(rules(hull(3))).toEqual(["R3", "R3"]);
  });
  it("R3 — a 5 mm RISER between two parallel faces: information, not a failure", () => {
    const up: Vec3 = [0, 1, 0];
    const p = part("R", [face("UFM_R_low", [[-100, 60, -50], [0, 60, -50], [0, 60, 50], [-100, 60, 50]], up), face("UFM_R_high", [[0, 65, -50], [100, 65, -50], [100, 65, 50], [0, 65, 50]], up), face("UFM_R_step", [[0, 60, -50], [0, 65, -50], [0, 65, 50], [0, 60, 50]], [-1, 0, 0])], []);
    expect(rules(p)).toEqual(["R3(info)"]);
  });
  it("R4 — two neighbours 19° apart (one face, or 30° at least)", () => {
    const a = Math.PI * (19 / 180);
    const p = part("Q", [face("UFM_Q_a", [[0, 0, -50], [100, 0, -50], [100, 0, 50], [0, 0, 50]], [0, 1, 0]), face("UFM_Q_b", [[-100 * Math.cos(a), 100 * Math.sin(a), -50], [0, 0, -50], [0, 0, 50], [-100 * Math.cos(a), 100 * Math.sin(a), 50]], [Math.sin(a), Math.cos(a), 0])], []);
    expect(rules(p)).toEqual(["R4"]);
  });
  it("R4 — a face at 45° of elevation at its goal (B6)", () => {
    const s = Math.SQRT1_2;
    const p = part("E", [face("UFM_E_a", [[0, 0, -50], [100, 100, -50], [100, 100, 50], [0, 0, 50]], [-s, s, 0])], []);
    expect(rules(p, at0("E"))).toEqual(["R4"]);
  });
  it("R2 — the hull's top proxy 0.5 mm off its FLAT real face (ON it: 0.25 mm)", () => {
    expect(rules(hull(20, 0.5))).toEqual(["R2"]);
  });
  it("R2 — a SQUARE over a round shaft: each facet spans ±45° of the curve (the hexagon's ±30° at most)", () => {
    expect(rules(shaft(4))).toEqual(["R2", "R2", "R2", "R2"]);
  });
  it("⭐ R2 against the ρ-CLOSING (§7.1 row 4): one face over a 5 mm slot (under 2ρ: bridged) is ON the outer surface — no finding; over a 9 mm slot (open) its floor 20 mm under it — R2", () => {
    expect(rules(pocketBox({ proxy: "span", x: 2.5, depth: 20 }))).toEqual([]);
    expect(rules(pocketBox({ proxy: "span", x: 4.5, depth: 20 }))).toEqual(["R2"]);
  }, 60_000);
  it("a VIRTUAL face exempt: the case's cap lifted 30 mm off its mouth, and a resting proxy floating — no finding", () => {
    const p = hollowCase(30);
    const rest = face("UFM_C_rest", [[-10, 200, -10], [10, 200, -10], [10, 200, 10], [-10, 200, 10]], [0, 1, 0]);
    expect(rules({ ...p, proxy: [...p.proxy, rest] })).toEqual([]);
  });
});

/** ⭐ (2026-12-01, F-G1) a 100 × 60 × 80 box whose top-right edge (along z) is ROUNDED (radius `b`, `n` steps) in its render; its proxy the SHARP box
 *  (the fillet absorbed, R3) — `lift` raises the proxy's top off its flat real face */
const roundedEdge = (b: number, n: number, lift = 0): PartSolids => {
  const prof: [number, number][] = [[-50, 0], [50, 0], [50, 60 - b]];
  for (let k = 1; k < n; k++) prof.push([50 - b + b * Math.cos((Math.PI / 2) * (k / n)), 60 - b + b * Math.sin((Math.PI / 2) * (k / n))]);
  prof.push([50 - b, 60], [-50, 60]);
  const proxy = prismFaces([[-50, 0], [50, 0], [50, 60], [-50, 60]], 40, "UFM_B").map((f) => (lift === 0 ? f : { ...f, points: f.points.map((q): Vec3 => (q[1] > 59.999 ? [q[0], q[1] + lift, q[2]] : q)) }));
  return part("B", proxy, [mesh("B_render", prismFaces(prof, 40, "r"))]);
};

describe("⭐⭐ V2b (2026-12-01, his word on F-G1 — `PROXY_AND_COLLISION_RULES.md` §8 item 6) — a RIM FILLET narrower than w read by its DISTANCE", () => {
  it("a 2 mm round edge (4 steps) ABSORBED: the faces beside it pass R2 (its samples within w of the rim, within τ, turning under 85°)", () => {
    expect(rules(roundedEdge(2, 4))).toEqual([]);
  });
  it("⛔ control — a 20 mm round edge (6 steps): DEEPER than τ, still R2 (its own facets, R4)", () => {
    expect(rules(roundedEdge(20, 6)).filter((r) => r === "R2").length).toBeGreaterThanOrEqual(2);
  });
  it("⛔ control — over the 2 mm fillet, the top lifted 1 mm off its FLAT real face: its flush still judged (R2)", () => {
    expect(rules(roundedEdge(2, 4, 1))).toContain("R2");
  });
});

/** ⭐ (2026-12-02, F-G3 — his word *"(a) for the corners"*) THE PLINTH'S CORNER in small: a block 160 × 160 (plan x, y), 57.7 tall (z), ONE plan corner
 *  ROUNDED (r 46, 24 steps), its top edge all round a ROUND BEVEL `b` (3 steps, Blender's `bevel` profile 0.5) in its render; its proxy the SHARP
 *  outline STRADDLING the arc (`build_engine.py` `straddled_rect`: two facets 30° and 60°, at k·r from the arc's centre, k 0.97) — a node a face */
const straddledCorner = (b: number, L = 80, r = 46, Z = 57.7 / 2, k = 0.97): PartSolids => {
  const c = L - r;
  const outline = (d: number): [number, number][] => [[-(L - d), -(L - d)], [L - d, -(L - d)], ...Array.from({ length: 25 }, (_, i): [number, number] => [c + (r - d) * Math.cos((Math.PI / 2) * (i / 24)), c + (r - d) * Math.sin((Math.PI / 2) * (i / 24))]), [-(L - d), L - d]];
  const rings: [number, [number, number][]][] = [[-Z, outline(0)], ...Array.from({ length: 4 }, (_, i): [number, [number, number][]] => [Z - b + b * Math.sin((Math.PI / 2) * (i / 3)), outline(b - b * Math.cos((Math.PI / 2) * (i / 3)))])];
  const render: PartMesh[] = [];
  for (let s = 0; s + 1 < rings.length; s++) {
    const [z0, p0] = rings[s]!, [z1, p1] = rings[s + 1]!;
    p0.forEach((_, i) => {
      const j = (i + 1) % p0.length;
      const q: Vec3[] = [[p0[i]![0], p0[i]![1], z0], [p0[j]![0], p0[j]![1], z0], [p1[j]![0], p1[j]![1], z1], [p1[i]![0], p1[i]![1], z1]];
      render.push(face(`r${s}_${i}`, q, [p0[j]![1] - p0[i]![1], -(p0[j]![0] - p0[i]![0]), (p0[i]![0] - p1[i]![0]) * Math.sign(p0[i]![0]) + 0.01]));
    });
  }
  const [zt, top] = rings[rings.length - 1]!;
  render.push(face("r_top", top.map(([x, y]): Vec3 => [x, y, zt]), [0, 0, 1]), face("r_bottom", outline(0).map(([x, y]): Vec3 => [x, y, -Z]), [0, 0, -1]));
  // the proxy's outline: the sides on the block's own lines, the corner two facets STRADDLING the arc (each line: its normal's angle, its distance)
  const lines: [number, number][] = [[0, r], [30, k * r], [60, k * r], [90, r]];
  const corner = lines.slice(1).map(([a2, d2], i): [number, number] => {
    const [a1, d1] = lines[i]!;
    const [c1, s1, c2, s2] = [Math.cos((a1 * Math.PI) / 180), Math.sin((a1 * Math.PI) / 180), Math.cos((a2 * Math.PI) / 180), Math.sin((a2 * Math.PI) / 180)];
    const det = c1 * s2 - s1 * c2;
    return [c + (d1 * s2 - d2 * s1) / det, c + (c1 * d2 - c2 * d1) / det];
  });
  return part("K", prismFaces([[-L, -L], [L, -L], ...corner, [-L, L]], Z, "UFM_K"), [mesh("K_render", render)]);
};

describe("⭐⭐ V2c (2026-12-02, his word on F-G3 — `PROXY_AND_COLLISION_RULES.md` §8 item 6) — a rim fillet's TURN read UNDER the sample, where R2 reads", () => {
  it("the plinth's corner: its straddled facets' and its top's samples by the bevel ABSORBED (the nearest point: the wall beside, the bevel's start)", () => {
    expect(rules(straddledCorner(2.1))).toEqual([]);
  });
  it("⛔ control — the same corner, its top bevel 8 mm: DEEPER than τ — still R2", () => {
    expect(rules(straddledCorner(8))).toContain("R2");
  });
});

describe("⭐⭐ V3 — `Scene_2`'s report (not rebuilt here — its findings for the future workflows)", () => {
  it("three proxy NODES holding many faces (R7: E04, E05, E06 — E02 redrawn, GM13 G3); the slice's bevels absorbed (F-G1); E03 redrawn (§4.13): its bar below the rules' scale, F-E3-1 for his word; E17's proxy half turned inward (R2: ±180°); its resting proxies exempt", () => {
    const bytes = new Uint8Array(readFileSync(new URL("../Assets/Blender/World0_Scene2_engine/world0_scene_2_engine.glb", import.meta.url)));
    const j = glbJson(bytes);
    if (!("json" in j)) throw new Error(j.refusal);
    const { catalog } = readModelCatalog(j.json);
    if (catalog === null) throw new Error("refused");
    const bin = glbBin(bytes);
    const goals = new Map(partGeometry(j.json, bin, catalog).map((g) => [g.id, { position: [0, 0, 0] as Vec3, rotation: g.goal.rotation }]));
    const f = checkProxyFaces(readPartSolids(j.json, bin, catalog), goals);
    // ⭐ (2026-12-01, GM13 G3 — `SCENE_2_REWORK.md` §4.3, §4.4) the slice redrawn: − "R7 E02 UFM_E02_outer" (a node a face); its faces beside a SMALL
    // BEVEL (the plinth's 2.1 mm top edge, the case's 1.4 mm vertical edges) pass since his word on F-G1 (a rim fillet read by its distance) — the
    // plinth's four top CORNERS too since F-G3 (2026-12-02, his word "(a) for the corners": the fillet's turn read under the sample, V2c)
    expect(f.filter((x) => x.part !== "E03").map((x) => `${x.rule} ${x.part} ${x.node}`)).toEqual(["R7 E04 UFM_E04_outer", "R7 E05 UFM_E05_outer", "R7 E06 UFM_E06_outer", "R2 E17 UFM_E17_faces"]);
    // ⭐ (2026-12-04, `SCENE_2_REWORK.md` §4.13 F-E3-1 — his word owed, the checks NOT narrowed) − "R2 E03 UFM_E03_nose" (the nose now the bar's end
    // ring); the crank redrawn a node a face: its findings ALL on the BAR's faces (16.8 mm across, knees of 10.5 mm) — R3 its faces 3.1 – 8.2 mm
    // across, R4 its mitres' 22° and its inclined arms near 45°, R2 the render's 16-sided tube under a hexagon face; none on the nose or the flywheel
    const e03 = f.filter((x) => x.part === "E03");
    const bar = /^UFM_E03_(j\d|t\d_(up\d|pin|dn\d))_\d( \+ UFM_E03_(j\d|t\d_(up\d|pin|dn\d))_\d)?$/;
    expect(e03.filter((x) => !bar.test(x.node))).toEqual([]);
    expect(["R2", "R3", "R4", "other"].map((r) => e03.filter((x) => (r === "other" ? !["R2", "R3", "R4"].includes(x.rule) : x.rule === r)).length)).toEqual([111, 150, 136, 0]);
  });
});
