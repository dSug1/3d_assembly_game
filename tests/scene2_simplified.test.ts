// ⭐⭐⭐ (2026-12-01, GM13-G0b — `Claude/30_OBJECTS_3D/spec/SCENE_2_REWORK.md` §4.1, his word: *"GM13: before we do G1, we will simplify the scene 2
// scene: remove all the pieces and the introduction where the pieces rotate and land on the floor, leave only the plinth and the first part to be
// seated (the lower case), remove the change of orbit center (currently, when I press/left click and drag the orbit center moves), comment out the pick
// up of part."*) — `Scene_2` SIMPLIFIED: the slice E01 + E02 (D-S1), no introduction by default (D-S2), the browse glide deleted (D-S3), the pick-up
// commented out (D-S4), the face tap on the held part at once (D-S5), the lower case held from boot (D-S6). RED against `d3e9ee84` (no slice, the
// introduction on, the glide in the config, the source and the state, no boot hold, the pick-up live, the face tap waiting for the double-tap window).
import { readFileSync, existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SCENE_2 } from "../src/content/scene_2";
import { SCENES } from "../src/content/scenes";
import { DEFAULT_CONFIG, validateGestureConfig } from "../src/input/gestureConfig";
import { parseConfigOverrides } from "../src/input/config_override";
import * as goalLock from "../src/input/goal_lock";
import { catalogSlice, glbJson, readModelCatalog } from "../src/core/model_catalog";
import { pickableParts } from "../src/core/model_bodies";

const raw = (f: string) => readFileSync(new URL(`../src/${f}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");
/** the source's LIVE lines: the line comments and the doc comments' lines dropped */
const live = (f: string) =>
  raw(f)
    .split("\n")
    .filter((l) => !/^\s*(\/\/|\/\*\*|\*)/.test(l))
    .join("\n");
const flat = (s: string) => s.replace(/\s+/g, " ");
/** one method's source, from its signature to the first closing brace at the class's member indentation */
function method(f: string, sig: string): string {
  const s = raw(f);
  const i = s.indexOf(sig);
  expect(i, `${sig} not found`).toBeGreaterThanOrEqual(0);
  return s.slice(i, s.indexOf("\n  }\n", i) + 5);
}

describe("⭐ GM13 G0b — Scene_2 simplified (SCENE_2_REWORK.md §4.1)", () => {
  describe("D-S1 — the parts: the plinth and the lower case", () => {
    it("the model line slices E01 + E02 (⭐ 2026-12-04, §4.11 D-NP1: + E03, the next part by step); the .glb, the contact file and the boot rule kept (play() needs the boot)", () => {
      expect(SCENE_2.model?.parts).toEqual(["E01", "E02", "E03"]);
      expect(SCENE_2.model?.boot).toBeDefined();
      expect(SCENE_2.model?.boot?.anchors).toEqual(["E01"]);
      expect(SCENE_2.model?.contact).toBeDefined();
    });
    it("the slice read on today's .glb: no refusal, three parts; with the plinth placed the lower case is the one part that may be picked", () => {
      const bytes = new Uint8Array(readFileSync(new URL("../Assets/Blender/World0_Scene2_engine/world0_scene_2_engine.glb", import.meta.url)));
      const cat = readModelCatalog((glbJson(bytes) as { json: unknown }).json).catalog!;
      const s = catalogSlice(cat, SCENE_2.model!.parts!);
      expect(s.refusals).toEqual([]);
      expect(s.parts.map((p) => p.id)).toEqual(["E01", "E02", "E03"]);
      const parts = s.parts.map((p) => ({ id: p.id, step: p.step }));
      expect([...pickableParts(parts, new Set(["E01"]))]).toEqual(["E02"]);
      expect([...pickableParts(parts, new Set(["E01", "E02"]))]).toEqual(["E03"]); // ⭐ (§4.11) then the crankshaft
    });
    it("⛔ no other scene carries a model: the pick-up flow, the boot animation and the model's meshes are `Scene_2`'s alone", () => {
      expect(SCENES.filter((s) => s.model !== undefined).map((s) => s.id)).toEqual(["Scene_2"]);
    });
  });

  describe("D-S2 — no introduction", () => {
    it("`bootAnimOn` 0 by default (valid); the module and its slider kept", () => {
      expect(DEFAULT_CONFIG.bootAnimOn).toBe(0);
      expect(() => validateGestureConfig({ ...DEFAULT_CONFIG, bootAnimOn: 1 })).not.toThrow();
      expect(existsSync(new URL("../src/render/boot_anim_wiring.ts", import.meta.url))).toBe(true);
      expect(raw("render/tuning_menu.ts")).toContain('"bootAnimOn", 0, 1, 1)');
    });
  });

  describe("D-S3 — no centre moved by a press and drag: the browse glide DELETED", () => {
    it("not in the config (no key, refused from the URL)", () => {
      expect("browseArriveMm" in DEFAULT_CONFIG).toBe(false);
      const r = parseConfigOverrides(DEFAULT_CONFIG, "?browseArriveMm=12");
      expect(r.applied).toEqual([]);
      expect(r.rejected).toHaveLength(1);
    });
    it("not exported by `goal_lock.ts`", () => {
      expect("browseTargetOnPress" in goalLock).toBe(false);
      expect("browseGlideAt" in goalLock).toBe(false);
    });
    it("not in the press, the frame, the state, the pick, the menu", () => {
      const files = ["render/pointer_wiring.ts", "render/render_loop.ts", "render/scene_state.ts", "render/scene.ts", "render/model_bodies_wiring.ts", "render/tuning_menu.ts", "input/gestureConfig.ts", "input/goal_lock.ts", "core/idle_orbit.ts"];
      for (const f of files) {
        const s = live(f);
        for (const name of ["st.browseGlide", "browseGlide:", "browseFingerMm", "browseArriveMm", "browseTargetOnPress", "browseGlideAt"]) expect(s.includes(name), `${f}: ${name}`).toBe(false);
      }
    });
    it("⭐ kept: the model's drawn meshes (`st.modelBrowse`), read by the pick-up's meshes per part and the boot animation", () => {
      expect(raw("render/model_import.ts")).toMatch(/for \(const m of byLayer\.get\("render"\)!\) st\.modelBrowse\.add\(m\);/);
      expect(raw("render/model_import.ts")).toMatch(/\.filter\(\(m\) => st\.modelBrowse\.has\(m\)\)/);
    });
  });

  describe("D-S4 — the pick-up COMMENTED OUT (each block marked `GM13-G0b`, restored by uncommenting)", () => {
    const f = "render/model_bodies_wiring.ts";
    it("the pick by a tap, the cycle, the double tap that puts the part down: no longer live, kept commented", () => {
      const l = live(f);
      // ⭐ (2026-12-02 night, C9) `this.taps.record(` live again: the second tap of a double tap selects nothing (`scene2_held_case.test.ts` C9)
      for (const k of ['this.pending = { kind: "pick"', 'this.pending = { kind: "cycle"', 'this.pending = { kind: "put" }', "private partsNear(", "private pickParts("])
        expect(l.includes(k), k).toBe(false);
      const s = raw(f);
      expect(s).toMatch(/\/\/ this\.pending = \{ kind: "pick", id: near\[0\]!, others: near\.slice\(1\) \};/);
      expect(s).toMatch(/\/\/ {5}this\.pending = \{ kind: "cycle", id: near\[0\]! \};/);
      expect(s).toMatch(/\/\/ {3}this\.pending = \{ kind: "put" \};/);
      expect(s).toMatch(/\/\/ const kind = this\.taps\.record\(\{ x: pr\.x, y: pr\.y, t: pr\.t \}, now\);/);
    });
    it("the idle blend out to the scene orbit: no longer live — `st.modelIdle` held at 0", () => {
      const b = flat(method(f, "  private cameraBlends("));
      const l = flat(live(f));
      expect(l).not.toContain("st.modelIdle = this.idle;");
      expect(l).not.toContain("/ IDLE_MS");
      expect(b).toMatch(/this\.idle = 0; st\.modelIdle = 0; \/\//);
      expect(raw(f)).toMatch(/\/\/ st\.modelIdle = this\.idle;/);
    });
    it("kept live: the held part drawn, the seat, the level's end, the switch's blend, the dispatch of `before()`", () => {
      const l = live(f);
      for (const k of ["private draw(): void {", "private seated(now: number): void {", 'st.lastVerdict = done ? "the engine is assembled"', 'if (p.kind === "pick") this.pick(p.id, p.others, now);', "else if (p.kind === \"cycle\") this.cycleTo(p.id, now);", "else this.putDown(now);", "const k = smoother((now - sw.t0) / SWITCH_MS);"])
        expect(l.includes(k), k).toBe(true);
    });
    it("every commented-out block marked `GM13-G0b` with its reason (§4.1)", () => {
      const marks = raw(f).match(/\/\/ ⛔ GM13-G0b \(`SCENE_2_REWORK\.md` §4\.1 D-S4\)/g) ?? [];
      expect(marks.length).toBe(6); // the idle clock, the double tap, the cycle, the pick, the hit test, the idle blend
    });
  });

  describe("D-S5 — the face tap on the held part AT ONCE", () => {
    it("the tapped face due now (⛔ after the double-tap window); the tap still the flow's", () => {
      const l = flat(live("render/model_bodies_wiring.ts"));
      // ⭐ (2026-12-02 night, C9) …the tap recorded: a double tap's second selects nothing
      expect(l).toContain('this.st.modelTapTaken = e.pointerId; const kind = this.taps.record({ x: pr.x, y: pr.y, t: pr.t }, now); if (kind !== "DOUBLE_TAP" && pr.heldFace !== null) this.single = { faceId: pr.heldFace, due: now };');
      expect(l).not.toContain("due: now + this.st.cfg.doubleTapWindow");
    });
  });

  describe("D-S6 — the lower case held from boot", () => {
    const f = "render/model_bodies_wiring.ts";
    // ⭐ (2026-12-04, `SCENE_2_REWORK.md` §4.11 D-NP2) the boot hold is the first of the flow's OWED holds (`holdOwed` "boot", ⛔ the once-flag
    // `bootHeld`): the vectors of the generalised hold in `scene2_next_piece.test.ts`
    it("`before()` takes the first part by step, nothing held, through the pick's own path the boot's way — before the pending action", () => {
      const b = flat(method(f, "  before(_dt: number): void {"));
      expect(b).toContain("if (holdDue(this.holdOwed, {");
      expect(b).toContain('const how = this.holdOwed === "boot" ? "boot" : "next"; this.holdOwed = null; this.pick(next, [], now, how);');
      expect(b.indexOf("this.nextPart()")).toBeLessThan(b.indexOf("const p = this.pending;"));
      expect(raw(f)).toMatch(/\n {2}holdOwed: HoldOwed \| null = "boot";\n/);
    });
    it("the boot part: the parts that may be picked, the anchors excluded, by step then id (`nextHeldPart`)", () => {
      const b = flat(method(f, "  private nextPart(): string | null {"));
      expect(b).toContain("return nextHeldPart(parts, placed, this.host.anchors);");
    });
    it("⛔ a boot pick charges no episode and starts no camera switch — everything else of the pick as is", () => {
      const p = flat(method(f, "  private pick("));
      expect(p).toContain('private pick(id: string, others: readonly string[], now: number, how: "tap" | "boot" | "next" = "tap"): void {');
      expect(p).toContain('if (how !== "boot") this.switch = { kind: "toPiece", t0: now, from };');
      expect(p).toMatch(/if \(how === "tap"\) \{ st\.episodes\.touch\(--st\.episodeSeq, true, true\);(?: \/\/[^;]*?)? st\.episodes\.sync\(true\); \}/);
      expect(p.match(/this\.switch = /g)).toHaveLength(1);
      expect(p.match(/st\.episodes\.touch\(/g)).toHaveLength(1);
      // the pick's own path: the orbited piece, the orbit's state reset, the approach at its own distance, the highest pitch, the face most down
      for (const k of ["st.greenBox = m;", "resetOrbitState(st);", "st.orbit.reset(yaw, 1);", "st.approach = approachFor(st, own);", "restOnTappedFace(st, down.id);"]) expect(p, k).toContain(k);
    });
  });
});
