/**
 * ⭐⭐⭐ (2026-12-02 night — D-T5 REOPENED by the overnight run, his report on `Scene_2`: *"the tilted-pole orbit is not working on the top face nor
 * bottom face of the plinth"*, *"possible on top face of the plinth but it is extremely difficult, does not respond well, keeps the view tilted and the
 * piece does not move"* — `Claude/40_RENDER_SCENE/spec/TILTED_POLE_CLOSE_IN.md` §5 D-T5, §2.2 O6; `Claude/30_OBJECTS_3D/spec/SCENE_2_REWORK.md` §4.7)
 * A LEVEL FACE THAT IS NOT A RECTANGLE TAKES A LAYOUT SQUARE TO EACH OF ITS MAJOR EDGE DIRECTIONS (option (a) of `TILTED_POLE_TEST_SCENES.md`'s W8 —
 * a direction's edges ≥ ¼ of the longest's; a chamfer none): the frames square to the cap AND to such an edge in which it is not BROKEN — the entry edge's layout taken (`capTiltHeading`'s `along`); a rectangle's four
 * unchanged. Each RED against the code before (D-C2: none — W8, F3, F4: the square camera on the face left, the stall at the pole).
 */
import { describe, expect, it } from "vitest";
import { buildFaceMap } from "../src/input/face_map";
import { assignCharts, capTiltHeading, chartContour, type ChartAssignment, type ChartFace } from "../src/input/orbit_charts";
import type { Vec3 } from "../src/core/vec";
import { boxPolys, hullPolys, solid } from "./helpers/chart_shapes";

function assigned(polys: readonly (readonly Vec3[])[]): { C: ChartFace[]; A: ChartAssignment } {
  const s = solid(polys);
  const C = chartContour(buildFaceMap(s.faces, s.box));
  return { C, A: assignCharts(C) };
}
/** the plinth's outline as `build_engine.py`'s `straddled_rect` (x, z): a w × d rectangle, its corners of radius r two facets each (30° apart, at k·r) */
function straddled(w: number, d: number, r: number, k = 0.97): [number, number][] {
  const out: [number, number][] = [];
  const x = w / 2 - r, z = d / 2 - r;
  for (const [cx, cz, a0] of [[x, -z, -90], [x, z, 0], [-x, z, 90], [-x, -z, 180]] as const) {
    const lines: [number, number][] = [[a0, r], [a0 + 30, k * r], [a0 + 60, k * r], [a0 + 90, r]];
    for (let i = 0; i + 1 < lines.length; i++) {
      const [a1, d1] = lines[i]!, [a2, d2] = lines[i + 1]!;
      const [c1, s1, c2, s2] = [Math.cos((a1 * Math.PI) / 180), Math.sin((a1 * Math.PI) / 180), Math.cos((a2 * Math.PI) / 180), Math.sin((a2 * Math.PI) / 180)];
      const det = c1 * s2 - s1 * c2;
      out.push([cx + (d1 * s2 - d2 * s1) / det, cz + (c1 * d2 - c2 * d1) / det]);
    }
  }
  return out;
}
/** an upright prism (y up) on an outline (x, z), `h` high */
const prism = (o: readonly [number, number][], h: number): Vec3[][] => hullPolys(o.flatMap(([x, z]): Vec3[] => [[x, 0, z], [x, h, z]]));
const regular = (n: number, R: number): [number, number][] => Array.from({ length: n }, (_, i) => [R * Math.cos((2 * Math.PI * i) / n), R * Math.sin((2 * Math.PI * i) / n)]);
const caps = (C: readonly ChartFace[]) => C.filter((f) => Math.abs(f.n[1]) > 0.999);
const edgesOf = (f: ChartFace): Vec3[] => f.pts.map((p, k) => { const q = f.pts[(k + 1) % f.pts.length]!; const v: Vec3 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]]; const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; });
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

describe("⭐⭐⭐ D-T5 reopened — a polygon cap: a layout square to each of its MAJOR edge directions (option (a))", () => {
  it("⭐ `Scene_2`'s plinth (515.8 × 539 × 57.7 mm, its corners straddled — 12 sides): each cap a layout square to each MAJOR edge direction — its two long ones × AXIS+ / AXIS- (a 27 mm chamfer none: beyond it the corner facet would be the tilted chart's end, a pole)", () => {
    const { C, A } = assigned(prism(straddled(0.5158, 0.539, 0.0462), 0.0577));
    const cs = caps(C);
    expect(cs.length).toBe(2);
    for (const f of cs) {
      const ci = C.indexOf(f);
      expect(A.kind[ci]).toBe("CAP");
      const lay = A.layouts.get(ci)!;
      expect(lay.length).toBe(4);
      for (const h of lay) {
        expect(Math.abs(dot(h.axis, f.n))).toBeLessThan(0.02); // square to the cap
        expect(Math.max(Math.abs(h.axis[0]), Math.abs(h.axis[2]))).toBeGreaterThan(0.9999); // square to a LONG edge: along x or z
      }
    }
  });
  it("⭐ the plinth's top: a tilt for EVERY entry edge — over a long edge the layout square to it (four headings, distinct); over a chamfer the nearest long one", () => {
    const { C, A } = assigned(prism(straddled(0.5158, 0.539, 0.0462), 0.0577));
    const top = caps(C).find((f) => f.n[1] > 0)!;
    const hs: number[] = [];
    for (const e of edgesOf(top)) {
      const along: Vec3 = [-e[2], 0, e[0]]; // in the cap's plane, square to the edge (one way or the other: the layouts are held both ways)
      const h = capTiltHeading(A, C, top.index, top.n, 0, along);
      expect(h).not.toBeNull();
      hs.push(((h! % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI));
    }
    const distinct = hs.filter((h, i) => hs.findIndex((g) => Math.abs(Math.atan2(Math.sin(g - h), Math.cos(g - h))) < 1e-6) === i);
    expect(distinct.length).toBe(4);
  });
  it("a pentagon and a triangle cap (D-C2's own examples): a layout square to each edge — 5 and 3 axes, each both ways", () => {
    for (const [n, want] of [[5, 10], [3, 6]] as const) {
      const { C, A } = assigned(prism(regular(n, 0.24), 0.4));
      for (const f of caps(C)) expect(A.layouts.get(C.indexOf(f))!.length).toBe(want);
    }
  });
  it("⛔ control — a box: its four layouts each, unchanged (two frames × AXIS+ / AXIS-, in that order)", () => {
    const { C, A } = assigned(boxPolys(0.483, 0.3, 0.6));
    for (const f of caps(C)) {
      const lay = A.layouts.get(C.indexOf(f))!;
      expect(lay.map((h) => h.mode)).toEqual(["AXIS+", "AXIS-", "AXIS+", "AXIS-"]);
    }
  });
});
