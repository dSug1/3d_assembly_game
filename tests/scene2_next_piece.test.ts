/**
 * ⭐⭐⭐ (2026-12-04, GM13 — `Claude/30_OBJECTS_3D/spec/SCENE_2_REWORK.md` §4.11, his word: *"when the case is seated, do not finish the level but spawn
 * the next piece to be seated"*) THE NEXT PIECE AFTER THE SEAT: the slice grows to E03 (D-NP1); the part taken held — at boot and after a seat — one rule
 * (`nextHeldPart`, D-NP2); WHEN a seat's hold is taken — the scene at rest (`holdDue`, D-NP3); the wiring: one owner (`holdOwed`, ⛔ `bootHeld`), the
 * seat that leaves a part owes the hold, the next hold by the pick's own path with the pick's camera switch and NO episode (D-NP4, D-NP5).
 * RED against `54f74f4c` (no `nextHeldPart` / `holdDue`, the slice E01 + E02, the boot hold once, no hold after a seat).
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { holdDue, nextHeldPart, type HoldFacts } from "../src/core/model_bodies";
import { catalogSlice, glbJson, readModelCatalog } from "../src/core/model_catalog";
import { SCENE_2 } from "../src/content/scene_2";

const raw = (f: string) => readFileSync(new URL(`../src/${f}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const flat = (s: string) => s.replace(/\s+/g, " ");
/** one method's source, from its signature to the first closing brace at the class's member indentation */
function method(f: string, sig: string): string {
  const s = raw(f);
  const i = s.indexOf(sig);
  expect(i, `${sig} not found`).toBeGreaterThanOrEqual(0);
  return s.slice(i, s.indexOf("\n  }\n", i) + 5);
}
const AT_REST: HoldFacts = { held: false, switching: false, pending: false, pulls: 0, fingers: 0 };

describe("⭐ D-NP1 — the slice grows by the next part by step", () => {
  it("`Scene_2` plays E01, E02, E03; on today's .glb: no refusal, the case next after the plinth, the crankshaft after the case", () => {
    expect(SCENE_2.model?.parts).toEqual(["E01", "E02", "E03"]);
    const bytes = new Uint8Array(readFileSync(new URL("../Assets/Blender/World0_Scene2_engine/world0_scene_2_engine.glb", import.meta.url)));
    const cat = readModelCatalog((glbJson(bytes) as { json: unknown }).json).catalog!;
    const s = catalogSlice(cat, SCENE_2.model!.parts!);
    expect(s.refusals).toEqual([]);
    const parts = s.parts.map((p) => ({ id: p.id, step: p.step }));
    expect(parts).toEqual([{ id: "E01", step: 1 }, { id: "E02", step: 2 }, { id: "E03", step: 3 }]);
    expect(nextHeldPart(parts, new Set(["E01"]), ["E01"])).toBe("E02");
    expect(nextHeldPart(parts, new Set(["E01", "E02"]), ["E01"])).toBe("E03");
    expect(nextHeldPart(parts, new Set(["E01", "E02", "E03"]), ["E01"])).toBeNull(); // the slice complete: the level ends
  });
});

describe("⭐ D-NP2 — the part taken held: one rule, at boot and after a seat (`nextHeldPart`)", () => {
  const parts = [{ id: "A", step: 1 }, { id: "C", step: 3 }, { id: "B2", step: 2 }, { id: "B1", step: 2 }, { id: "D", step: 4 }];
  it("the first by step, then id, of the parts that may be picked (every earlier step placed), the anchors excluded", () => {
    expect(nextHeldPart(parts, new Set(["A"]), ["A"])).toBe("B1");
    expect(nextHeldPart(parts, new Set(["A", "B1"]), ["A"])).toBe("B2");
    expect(nextHeldPart(parts, new Set(["A", "B1", "B2"]), ["A"])).toBe("C");
  });
  it("⛔ an anchor not yet placed is never taken (the boot's first frame: none yet — asked again the next frame)", () => {
    expect(nextHeldPart(parts, new Set(), ["A"])).toBeNull();
    expect(nextHeldPart(parts, new Set(), [])).toBe("A"); // the control: without the anchor rule A would be taken
  });
  it("⛔ none left → null: today's slice E01 + E02 after the case's seat takes nothing (the level ends as before — the slice is the switch, D-NP7)", () => {
    expect(nextHeldPart([{ id: "E01", step: 1 }, { id: "E02", step: 2 }], new Set(["E01", "E02"]), ["E01"])).toBeNull();
  });
});

describe("⭐ D-NP3 — WHEN the hold is taken (`holdDue`)", () => {
  it("nothing owed, or a part held: never", () => {
    expect(holdDue(null, AT_REST)).toBe(false);
    expect(holdDue("seat", { ...AT_REST, held: true })).toBe(false);
    expect(holdDue("boot", { ...AT_REST, held: true })).toBe(false);
  });
  it("a seat's: only at rest — the seat's switch over, nothing pending, no pull animating, no finger down", () => {
    expect(holdDue("seat", AT_REST)).toBe(true);
    expect(holdDue("seat", { ...AT_REST, switching: true })).toBe(false);
    expect(holdDue("seat", { ...AT_REST, pending: true })).toBe(false);
    expect(holdDue("seat", { ...AT_REST, pulls: 1 })).toBe(false);
    expect(holdDue("seat", { ...AT_REST, fingers: 1 })).toBe(false);
  });
  it("the boot's: at once, as G0b built it (D-S6 unchanged — its first frame)", () => {
    expect(holdDue("boot", { ...AT_REST, fingers: 1, pulls: 1 })).toBe(true);
  });
});

describe("⭐ the wiring (`render/model_bodies_wiring.ts`): one owner, the seat owes the hold, the pick's path", () => {
  const f = "render/model_bodies_wiring.ts";
  it("`holdOwed` (\"boot\" at the start) replaces the once-flag `bootHeld`; `before()` takes the owed hold through `holdDue` and `nextPart()`, before the pending action and before the seat's check", () => {
    expect(raw(f)).toMatch(/\n {2}holdOwed: HoldOwed \| null = "boot";\n/);
    expect(raw(f)).not.toMatch(/this\.bootHeld|\n {2}bootHeld = /); // ⛔ the once-flag: no field, no reader (its name kept in a comment)
    const b = flat(method(f, "  before(_dt: number): void {"));
    expect(b).toContain(
      "if (holdDue(this.holdOwed, { held: this.held !== null, switching: this.switch !== null, pending: this.pending !== null, pulls: this.st.goalPulls.size, fingers: this.st.gestureSpan.active })) {",
    );
    expect(b).toMatch(/const next = this\.nextPart\(\); if \(next !== null\) \{ const how = this\.holdOwed === "boot" \? "boot" : "next"; this\.holdOwed = null; this\.pick\(next, \[\], now, how\); \}/);
    expect(b.indexOf("this.nextPart()")).toBeLessThan(b.indexOf("const p = this.pending;"));
    expect(b.indexOf("this.nextPart()")).toBeLessThan(b.indexOf("this.seated(now)"));
  });
  it("`nextPart()` reads the one rule over the slice's parts (`nextHeldPart`), nothing once the level is complete", () => {
    const n = flat(method(f, "  private nextPart(): string | null {"));
    expect(n).toContain("if (this.st.levelEnd.result !== null) return null;");
    expect(n).toContain("return nextHeldPart(parts, placed, this.host.anchors);");
  });
  it("`seated()`: a part of the slice left → the next hold owed (⛔ the level's end); none left → nothing owed (the level ends, D-S7)", () => {
    const s = flat(method(f, "  private seated(now: number): void {"));
    expect(s).toContain("const done = placed.size === this.ids.length;");
    expect(s).toContain('if (!done) this.holdOwed = "seat";');
  });
  it("the pick's three ways: a tap's (the switch, one episode), the boot's (⛔ neither), the next hold's (the switch, ⛔ no episode)", () => {
    const p = flat(method(f, "  private pick("));
    expect(p).toContain('private pick(id: string, others: readonly string[], now: number, how: "tap" | "boot" | "next" = "tap"): void {');
    expect(p).toContain('if (how !== "boot") this.switch = { kind: "toPiece", t0: now, from };');
    expect(p).toMatch(/if \(how === "tap"\) \{ st\.episodes\.touch\(--st\.episodeSeq, true, true\);(?: \/\/[^;]*?)? st\.episodes\.sync\(true\); \}/);
    expect(p.match(/this\.switch = /g)).toHaveLength(1);
    expect(p.match(/st\.episodes\.touch\(/g)).toHaveLength(1);
  });
});
