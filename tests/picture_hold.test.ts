/**
 * ⭐⭐ (2026-12-03, his report on `Scene_2`: *"during the piece roll, the isometric view changes"* — `Claude/30_OBJECTS_3D/spec/SCENE_2_REWORK.md` §4.10,
 * `Claude/20_GAME_RULES/spec/SCENE_WORKFLOW.md` §10.3 C16, `Claude/10_INPUT_TOUCH/spec/PIECE_TURN.md` R5, §11) THE CAMERA THROUGH THE PIECE ZONE'S
 * GESTURE: the pose drawn when it began, whatever the picture's pose does as the piece's pose changes (a long piece's lift: the eye along its line, the
 * target with the gizmo's foot); blended back once it is over; no hold — the picture's pose itself. RED on the mutant `pictureHold` = the picture's
 * pose (the code before: the camera slid 105 mm through a roll, 138 mm through a turn).
 */
import { describe, expect, it } from "vitest";
import { newPieceTurnState, pictureHold, PICTURE_HOLD_TAU_MS, type CameraPose } from "../src/render/piece_turn_wiring";
import { DEFAULT_CONFIG, validateGestureConfig } from "../src/input/gestureConfig";
import type { SceneState } from "../src/render/scene_state";
import type { Vec3 } from "../src/core/vec";

const FRAME = 1000 / 60;
function stOf(hold = 1): SceneState {
  return { pieceTurn: newPieceTurnState(), greenBox: { name: "E02" }, cfg: { ...DEFAULT_CONFIG, zoneCameraHold: hold } } as unknown as SceneState;
}
/** the picture's pose as a turn of the long case moves it: the eye along its line (0 – 124 mm), the target with the foot (0 – 10 mm) */
function pic(k: number): CameraPose {
  const s = Math.sin(k / 6);
  return { eye: [-2.3 + 0.124 * s, 0.37, 0], look: [-0.256 + 0.01 * s, 0.021, 0.004 * s], up: [0.1, 0.995, 0] };
}
const far = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const draw = (st: SceneState, p: CameraPose): CameraPose => pictureHold(st, p.eye, p.look, p.up, FRAME);
/** a gesture begins as `beginTurn` takes it: the pose drawn last */
const begin = (st: SceneState): void => {
  st.pieceTurn.phase = "TURNING";
  st.pieceTurn.picHold = { id: "E02", pose: st.pieceTurn.picLast!, w: 1 };
};

describe("⭐ C16 — the camera keeps its pose through the piece zone's gesture (his 'the view changes during the roll')", () => {
  it("no gesture: the picture's pose itself, recorded as the last drawn", () => {
    const st = stOf();
    const p = pic(0);
    const out = draw(st, p);
    expect(out.eye).toBe(p.eye);
    expect(out.look).toBe(p.look);
    expect(out.up).toBe(p.up);
    expect(st.pieceTurn.picLast).toEqual(out);
  });
  it("through a roll (TURNING) the pose drawn when it began — the picture's eye moving 124 mm, its target 10 mm", () => {
    const st = stOf();
    const p0 = draw(st, pic(0));
    begin(st);
    for (let k = 1; k <= 40; k++) {
      const out = draw(st, pic(k));
      expect(far(out.eye, p0.eye)).toBeLessThan(1e-12);
      expect(far(out.look, p0.look)).toBeLessThan(1e-12);
      expect(far(out.up, p0.up)).toBeLessThan(1e-9);
    }
  });
  it("once over (BACK), blended back to the picture's pose at τ; IDLE releases the hold", () => {
    const st = stOf();
    const p0 = draw(st, pic(0));
    begin(st);
    const to = pic(9);
    draw(st, to);
    st.pieceTurn.phase = "BACK";
    const one = draw(st, to);
    const w = Math.exp(-FRAME / PICTURE_HOLD_TAU_MS);
    expect(one.eye[0]).toBeCloseTo(to.eye[0] + w * (p0.eye[0] - to.eye[0]), 12);
    expect(one.look[0]).toBeCloseTo(to.look[0] + w * (p0.look[0] - to.look[0]), 12);
    st.pieceTurn.phase = "IDLE";
    let out = one;
    for (let k = 0; k < 160 && st.pieceTurn.picHold !== null; k++) out = draw(st, to);
    expect(st.pieceTurn.picHold).toBeNull();
    expect(far(out.eye, to.eye)).toBeLessThan(0.124 * 1e-4 + 1e-12);
    expect(draw(st, to).eye).toBe(to.eye);
  });
  it("`zoneCameraHold` 0 (the code before): no hold — the picture's pose itself; 1 by default, 0 or 1 only", () => {
    const st = stOf(0);
    draw(st, pic(0));
    begin(st);
    const p = pic(7);
    expect(draw(st, p).eye).toBe(p.eye);
    expect(st.pieceTurn.picHold).toBeNull();
    expect(DEFAULT_CONFIG.zoneCameraHold).toBe(1);
    expect(() => validateGestureConfig({ ...DEFAULT_CONFIG, zoneCameraHold: 0 })).not.toThrow();
    expect(() => validateGestureConfig({ ...DEFAULT_CONFIG, zoneCameraHold: 0.5 })).toThrow();
  });
  it("another piece in hand: the hold dropped", () => {
    const st = stOf();
    draw(st, pic(0));
    st.pieceTurn.phase = "TURNING";
    st.pieceTurn.picHold = { id: "E01", pose: { eye: [9, 9, 9], look: [0, 0, 0], up: [0, 1, 0] }, w: 1 };
    const p = pic(3);
    expect(draw(st, p).eye).toBe(p.eye);
    expect(st.pieceTurn.picHold).toBeNull();
  });
});
