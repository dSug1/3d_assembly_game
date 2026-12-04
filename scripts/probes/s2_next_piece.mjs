// ⭐⭐ `Scene_2`'s NEXT PIECE AFTER THE SEAT (2026-12-04, his word: *"when the case is seated, do not finish the level but spawn the next piece to be
// seated"* — `Claude/30_OBJECTS_3D/spec/SCENE_2_REWORK.md` §4.11, D-NP1 – D-NP9). DETERMINISTIC (the replay probe's virtual clock), built on
// `s2_seat_view.mjs`: `Scene_2` booted with the case held (G0b), the level's clock started (as a first press makes it), the case set ON its goal
// (the capture, the commit, the seat — as `s2_seat_view.mjs`), then every 3 frames: the view's ROLL, the part held, the goal's count, the level's
// end, the episodes. FAIL: the level ended at the case's seat; the next part (E03) not held; the view rolled over 1° when the seat's switch is
// over; an episode charged by the next hold; the camera not still once both switches are over. Then E03's SEAT TRIED by today's rules (a played
// itinerary: the gizmo onto the case's top, the approach all the way in — as `s2_walks.mjs`'s seat): the nearest E03 came to its goal (position,
// angle) and whether it was captured — INFORMATION (expected: not — the plunge, §3 decision 3), never a FAIL.
//   URL=http://127.0.0.1:5191/?sceneIndex=3&bootAnimOn=0&idleOrbitOn=0&bootSeed=1 [SHOTS=<dir>] [NOSEAT=1] [FACE=f1] [DIAG=1] node scripts/probes/s2_next_piece.mjs
//   (FACE: E03's resting face set first, as a tap on it does; DIAG: the face map and the gizmo once E03 is held)
//   (scripts/probes/s2_next_piece.sh starts a dev server and stops it — the runbook: scripts/probes/ORBIT_GATES.md)
import { guardProbe } from "./probe_guard.mjs";
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const URL = process.env.URL ?? "http://127.0.0.1:5191/?sceneIndex=3&bootAnimOn=0&idleOrbitOn=0&bootSeed=1";
const port = 9300 + Math.floor(Math.random() * 600);
const prof = join(tmpdir(), `replay_probe_profile_s2next_${process.pid}`);
const profTmp = join(prof, "tmp");
mkdirSync(profTmp, { recursive: true });
const QUIET = ["--disable-component-update", "--disable-background-networking", "--no-first-run", "--no-default-browser-check", "--disable-default-apps", "--disable-extensions", "--disable-sync", "--disable-breakpad", "--metrics-recording-only"];
const chrome = spawn(process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--disable-gpu", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", `--remote-debugging-port=${port}`, "--window-size=1200,800", `--user-data-dir=${prof}`, ...QUIET, "about:blank"], { stdio: "ignore", env: { ...process.env, TEMP: profTmp, TMP: profTmp } });
const kill = () => { if (process.platform === "win32" && chrome.pid !== undefined) spawnSync("taskkill", ["/PID", String(chrome.pid), "/T", "/F"], { stdio: "ignore" }); else chrome.kill(); };
const MS = 14 * 60_000;
const watchdog = setTimeout(() => { console.error("WATCHDOG"); kill(); try { rmSync(prof, { recursive: true, force: true }); } catch {} process.exit(2); }, MS);
watchdog.unref();
guardProbe({ chromePid: chrome.pid, prof, ms: MS + 30_000 });

const CLOCK = `(() => { let T = 1000; const q = []; let id = 0;
  performance.now = () => T; Date.now = () => 1.7e12 + T;
  window.requestAnimationFrame = (cb) => { q.push(cb); return ++id; }; window.cancelAnimationFrame = () => {};
  window.__step = (n) => { for (let i = 0; i < n; i++) { T += 1000 / 60; const cbs = q.splice(0); for (const cb of cbs) { try { cb(T); } catch (e) { window.__stepErr = String(e); } } } return T; }; })();`;
// the view's roll (the camera's up on the glass against the world's vertical on the glass, degrees — as s2_seat_view.mjs), the camera, the part held, the
// goal's count, the level's end, the episodes, the clock, the verdict; E03's distance to its goal (position mm, angle deg) when it has a body
const VIEW = `(() => { const s = window.__st, c = s.camera, t = c.getTarget(), u = c.upVector, OM = window.__OM;
  const f = [t.x - c.position.x, t.y - c.position.y, t.z - c.position.z]; const fl = Math.hypot(...f); const F = f.map((x) => x / fl);
  const onGlass = (v) => { const d = v[0] * F[0] + v[1] * F[1] + v[2] * F[2]; const w = [v[0] - d * F[0], v[1] - d * F[1], v[2] - d * F[2]]; const l = Math.hypot(...w); return l > 1e-9 ? w.map((x) => x / l) : null; };
  const a = onGlass([u.x, u.y, u.z]), b = onGlass([0, 1, 0]);
  const roll = a && b ? (Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * 180) / Math.PI : NaN;
  let gap = null; const g = s.sceneSpec.final ? s.sceneSpec.final.bodies.find((x) => x.id === "E03") : null; const p = OM && g ? OM.worldPlacementOf(s.world, "E03") : null;
  if (g && p) { const U = s.sceneSpec.unitM ?? 1, q = p.orientation; gap = [+(Math.hypot(p.position[0] - g.position[0] * U, p.position[1] - g.position[1] * U, p.position[2] - g.position[2] * U) * 1000).toFixed(1), +((2 * Math.acos(Math.min(1, Math.abs(q[0]))) * 180) / Math.PI).toFixed(1), +((p.position[1] - g.position[1] * U) * 1000).toFixed(1)]; }
  return { roll: +roll.toFixed(2), up: [u.x, u.y, u.z].map((x) => +x.toFixed(3)), pos: [c.position.x, c.position.y, c.position.z], look: F, elevDeg: +((Math.asin(-F[1]) * 180) / Math.PI).toFixed(1), held: s.greenBox ? s.greenBox.name : null,
    placed: s.goalCommit.count, total: s.goalCommit.total, end: s.levelEnd.result !== null, ep: s.episodes.total, clock: s.sceneStartMs, gap, ap: s.approach, gz: s.asmGizmoAt ? s.asmGizmoAt.map((x) => +(x * 1000).toFixed(0)) : null, n: s.gizmoNormal ? s.gizmoNormal.map((x) => +x.toFixed(2)) : null, v: String(s.lastVerdict ?? "").slice(0, 90) }; })()`;

let fails = 0;
const fail = (m) => { console.log(`⛔ ${m}`); fails++; };
const ok = (m) => console.log(`✅ ${m}`);
try {
  let targets = null;
  for (let i = 0; i < 60 && !targets; i++) { await sleep(250); try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); } catch {} }
  const page = targets?.find((t) => t.type === "page");
  if (!page) throw new Error("no DevTools page");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r, { once: true }));
  let id = 0, errors = 0;
  const pending = new Map();
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
    if (m.method === "Runtime.exceptionThrown") { errors++; console.log("EXCEPTION", JSON.stringify(m.params.exceptionDetails).slice(0, 400)); }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const i = ++id; const tm = setTimeout(() => { pending.delete(i); reject(new Error(`${method} timed out`)); }, 60000);
    pending.set(i, (v) => { clearTimeout(tm); resolve(v); }); ws.send(JSON.stringify({ id: i, method, params }));
  });
  const ev = async (expr) => { const r = await send("Runtime.evaluate", { returnByValue: true, awaitPromise: true, expression: expr }); if (r?.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 600)); return r?.result?.value; };
  const step = (n) => ev(`window.__step(${n})`);
  const shot = async (name) => {
    if (!process.env.SHOTS) return;
    const r = await send("Page.captureScreenshot", { format: "png" });
    mkdirSync(process.env.SHOTS, { recursive: true });
    writeFileSync(join(process.env.SHOTS, `${name}.png`), Buffer.from(r.data, "base64"));
  };
  await send("Runtime.enable");
  await send("Page.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", { source: CLOCK });
  await send("Page.navigate", { url: URL });
  let held = null;
  for (let i = 0; i < 900 && held !== "E02"; i++) { await sleep(40); held = await ev(`(() => { try { if (window.__step) window.__step(4); const s = window.__st; return s && s.greenBox && s.asmWorldMap && s.modelHooks ? s.greenBox.name : null; } catch (e) { return null; } })()`); }
  if (held !== "E02") throw new Error(`Scene_2 did not boot with the case held (${held})`);
  await ev(`[...document.querySelectorAll('pre[data-role="error"]')].forEach((x) => x.remove())`);
  await step(60);
  await ev(`import("/src/core/object_model.ts").then((a) => { window.__OM = a; return 1; })`);
  // the slice as the game plays it, and E03 as it lies (its body, its faces as the game reads them)
  const slice = JSON.parse(await ev(`JSON.stringify(window.__st.sceneSpec.final.bodies.map((b) => b.id))`));
  console.log(`the slice played: ${slice.join(", ")}`);
  const e03 = JSON.parse(await ev(`(() => { const s = window.__st, OM = window.__OM, p = OM.worldPlacementOf(s.world, "E03"); const t = s.topoOf.get("E03");
    return JSON.stringify({ at: p ? p.position.map((x) => +(x * 1000).toFixed(0)) : null, q: p ? p.orientation.map((x) => +x.toFixed(3)) : null, faces: t ? t.faces.map((f) => ({ id: f.id, n: f.normal.map((x) => +x.toFixed(2)) })) : null }); })()`));
  console.log(`E03 before the seat: ${JSON.stringify(e03)}`);
  // ⭐ the level's clock started, as a first press makes it (⛔ else the level could not end on the old code either: "played")
  await ev(`(() => { const s = window.__st; if (s.sceneStartMs === null) s.sceneStartMs = performance.now(); return 1; })()`);
  const v0 = await ev(VIEW);
  console.log(`held, before the seat:  roll ${v0.roll}°  elev ${v0.elevDeg}°  up ${JSON.stringify(v0.up)}  ${v0.placed}/${v0.total}  episodes ${v0.ep}`);
  await shot("0_held");
  // the case set on its goal, 2 mm above it (as s2_seat_view.mjs): the capture pulls it in, commits it, the flow seats it
  await ev(`(() => { const st = window.__st, OM = window.__OM; const g = st.sceneSpec.final.bodies.find((b) => b.id === "E02"); const u = st.sceneSpec.unitM ?? 1;
    const q = Array.isArray(g.orientation) ? g.orientation : [1, 0, 0, 0];
    const at = { position: [g.position[0] * u, g.position[1] * u + 0.002, g.position[2] * u], orientation: q };
    st.orbitPiecePlaced = true;
    st.greenBox.position.set(...at.position); st.greenBox.rotationQuaternion.set(q[1], q[2], q[3], q[0]); st.world = OM.setLocalPlacement(st.world, "E02", at); return 1; })()`);
  const rows = [];
  for (let f = 0; f <= 180; f += 3) { rows.push([f, await ev(VIEW)]); await step(3); }
  const dAng = (a, b) => (Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * 180) / Math.PI;
  for (let i = 0; i < rows.length; i++) {
    const [f, v] = rows[i];
    const p = i > 0 ? rows[i - 1][1] : v;
    const dmm = Math.hypot(v.pos[0] - p.pos[0], v.pos[1] - p.pos[1], v.pos[2] - p.pos[2]) * 1000 / 3;
    console.log(`  f${String(f).padStart(4)}  roll ${String(v.roll).padStart(7)}°  elev ${String(v.elevDeg).padStart(6)}°  cam ${dmm.toFixed(1).padStart(6)} mm/fr  ${dAng(v.look, p.look).toFixed(2).padStart(5)}°/3fr  held ${String(v.held).padEnd(4)}  ${v.placed}/${v.total}${v.end ? " END" : ""}  ep ${v.ep}  ${v.v}`);
  }
  await shot("1_next_held");
  // ── the verdicts ──
  const iSeat = rows.findIndex(([, v]) => v.held === null);
  const iNext = rows.findIndex(([, v], i) => i > iSeat && iSeat >= 0 && v.held !== null);
  const last = rows[rows.length - 1][1];
  if (iSeat < 0) fail("the case was never out of the hand (not seated) — the probe's teleport, not the flow");
  else ok(`the case seated at f${rows[iSeat][0]} (out of the hand; ${rows[iSeat][1].placed}/${rows[iSeat][1].total} placed)`);
  if (rows.some(([, v]) => v.end)) fail(`the level ENDED at the case's seat (f${rows.find(([, v]) => v.end)[0]}) — his word: "do not finish the level"`);
  else ok("the level NOT ended after the case's seat (its clock started)");
  if (last.held !== "E03") fail(`the next part not held (held ${last.held}) — his word: "spawn the next piece to be seated"`);
  else ok(`the next part held: E03, taken at f${rows[iNext][0]} (${((rows[iNext][0] - rows[iSeat][0]) * 1000 / 60).toFixed(0)} ms after the seat)`);
  if (iNext > 0) {
    const j = rows[iNext - 1][1];
    if (!(Number.isFinite(j.roll) && j.roll <= 1)) fail(`the view ROLLED ${j.roll}° when the seat's switch is over (C14)`);
    else ok(`the seat's switch over, the view upright (roll ${j.roll}°, elevation ${j.elevDeg}°)`);
    if (last.ep !== v0.ep) fail(`the next hold charged ${last.ep - v0.ep} episode(s)`);
    else ok(`no episode charged (${v0.ep} → ${last.ep}); the clock ${last.clock === v0.clock ? "goes on" : "CHANGED"}`);
    const a = rows[rows.length - 2][1];
    const still = Math.hypot(last.pos[0] - a.pos[0], last.pos[1] - a.pos[1], last.pos[2] - a.pos[2]) * 1000;
    if (still > 0.01) fail(`the camera still moving ${still.toFixed(3)} mm in 3 frames after both switches`);
    else ok(`both switches over: the camera still (${still.toFixed(4)} mm in 3 frames); the roll in the piece orbit ${last.roll}° (at boot ${v0.roll}°), elevation ${last.elevDeg}° (at boot ${v0.elevDeg}°)`);
    const steps = rows.slice(1).map(([, v], i) => Math.hypot(v.pos[0] - rows[i][1].pos[0], v.pos[1] - rows[i][1].pos[1], v.pos[2] - rows[i][1].pos[2]) * 1000 / 3);
    console.log(`   the camera's largest step: ${Math.max(...steps.slice(0, iNext)).toFixed(1)} mm a frame in the seat's switch, ${Math.max(...steps.slice(iNext)).toFixed(1)} in the pick's`);
  }
  if (errors > 0) fail(`${errors} exceptions`);
  const stepErr = await ev("window.__stepErr ?? null");
  if (stepErr) fail(`a frame threw: ${stepErr}`);

  // ── E03's seat TRIED by today's rules (information) ──
  if (process.env.DIAG && last.held === "E03") {
    // the assembly the next hold orbits: the face map's key, box, top and TOP facets; the gizmo's state; E02's placement
    console.log("DIAG", await ev(`(() => { const s = window.__st, OM = window.__OM, w = s.asmWorldMap, m = w ? w.map : null, r = (v) => v ? v.map((x) => +(x * 1000).toFixed(1)) : v;
      return JSON.stringify({ key: w ? w.key : null, box: m ? [r(m.box.lo), r(m.box.hi)] : null, top: m ? +(m.top * 1000).toFixed(1) : null, facets: m ? m.facets.filter((f) => f.kind !== "SIDE").map((f) => ({ k: f.kind, n: f.n.map((x) => +x.toFixed(2)), e: +(f.e * 1000).toFixed(1), real: f.real })) : null,
        asm: s.asm ? { c: r(s.asm.centre), rad: +(s.asm.radius * 1000).toFixed(0) } : null, asmG: r(s.asmG), asmGizmo: r(s.asmGizmo), at: r(s.asmGizmoAt), e02: r(OM.worldPlacementOf(s.world, "E02").position), committed: ["E01", "E02", "E03"].filter((id) => s.goalCommit.has(id)) }); })()`));
  }
  if (last.held === "E03" && !process.env.NOSEAT) {
    const t = JSON.parse(await ev(`(() => { const s = window.__st, p = s.orbitPieces[0], t = s.topoOf.get("E03");
      return JSON.stringify({ rest: p && p.restingFace ? { n: p.restingFace.normal.map((x) => +x.toFixed(2)), faces: p.restingFace.faces.map((i) => t.faces[i].id) } : null }); })()`));
    console.log(`\nE03 held: its resting face ${JSON.stringify(t.rest)}; at the hold ${JSON.stringify(last.gap)} (mm, deg, dy mm from its goal), the gizmo ${JSON.stringify(last.gz)} n ${JSON.stringify(last.n)}`);
    const R0 = JSON.parse(await ev(`JSON.stringify((() => { const r = window.__st.canvas.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })())`));
    const CL = [R0[0] + 3, R0[1] + 3, R0[2] - 3, R0[3] - 3];
    const clamp = (x, y) => [Math.max(CL[0], Math.min(CL[2], x)), Math.max(CL[1], Math.min(CL[3], y))];
    const mouse = (type, x, y, buttons) => send("Input.dispatchMouseEvent", { type, x, y, button: "left", buttons, clickCount: 1 });
    const keyA = (down) => send("Input.dispatchKeyEvent", down ? { type: "rawKeyDown", key: "a", code: "KeyA", windowsVirtualKeyCode: 65, nativeVirtualKeyCode: 65 } : { type: "keyUp", key: "a", code: "KeyA", windowsVirtualKeyCode: 65 });
    let best = { mm: Infinity, deg: Infinity, dy: NaN, at: "" };
    let captured = false;
    const watch = async (leg) => { const v = await ev(VIEW); if (v.gap && v.gap[0] < best.mm) best = { mm: v.gap[0], deg: v.gap[1], dy: v.gap[2], at: leg }; if (v.placed === v.total) captured = true; return v; };
    const drag = async (leg, x, y, dx, dy, n, a = false, until = null) => {
      if (a) await keyA(true);
      await mouse("mousePressed", x, y, 1); await step(2);
      let hit = false;
      for (let k = 0; k < n && !hit; k++) { [x, y] = clamp(x + dx, y + dy); await mouse("mouseMoved", x, y, 1); await step(1); if (k % 4 === 3) { const v = await watch(leg); if (until) hit = until(v); } }
      await mouse("mouseReleased", x, y, 0);
      if (a) await keyA(false);
      for (let k = 0; k < 10; k++) { await step(4); await watch(leg); }
      return hit;
    };
    const far = (x0) => (x0 < (R0[0] + R0[2]) / 2 ? R0[2] - 60 : R0[0] + 60);
    const onTop = (v) => v.n && v.n[1] < -0.99;
    // FACE=<topology face id>: that face made the resting face first, as a tap on it makes it (`selectRestingFace` — the face tap's own call; ⛔
    // `restOnTappedFace` alone records the face and turns nothing)
    if (process.env.FACE) {
      await ev(`import("/src/render/pointer_wiring.ts").then((g) => g.selectRestingFace(window.__st, ${JSON.stringify(process.env.FACE)}))`);
      for (let k = 0; k < 15; k++) { await step(4); await watch("face"); }
      const r = JSON.parse(await ev(`(() => { const p = window.__st.orbitPieces[0]; return JSON.stringify(p && p.restingFace ? p.restingFace.normal.map((x) => +x.toFixed(2)) : null); })()`));
      console.log(`  FACE ${process.env.FACE} made the resting face: its normal ${JSON.stringify(r)}; E03 ${JSON.stringify((await ev(VIEW)).gap)}`);
    }
    // the gizmo onto the case's top, near its middle (dy into the pole), as s2_walks.mjs's seat
    for (let i = 0; i < 4; i++) { const x = far(600); if (await drag("seat.to.top", x, R0[3] - 20, 0, -3, 60, false, (v) => onTop(v) && Math.hypot(v.gz[0], v.gz[2]) < 60)) break; }
    const sTop = await watch("on.top");
    console.log(`  the gizmo onto the case's top: ${JSON.stringify(sTop.gz)} n ${JSON.stringify(sTop.n)}; E03 ${JSON.stringify(sTop.gap)}`);
    // which way is IN (the approach's key and a short drag), then all the way in
    const a0 = (await ev(VIEW)).ap; await drag("probe.in", far(600), (R0[1] + R0[3]) / 2, 0, -5, 12, true); const inDy = (await ev(VIEW)).ap < a0 - 1e-6 ? -1 : 1;
    for (let i = 0; i < 6 && !captured; i++) await drag("seat.approach", far(600), inDy < 0 ? R0[3] - 20 : R0[1] + 40, 0, inDy * 4, 150, true, () => captured);
    const sIn = await watch("in");
    console.log(`  all the way in: approach ${sIn.ap.toFixed(3)}, the gizmo ${JSON.stringify(sIn.gz)} n ${JSON.stringify(sIn.n)}; E03 ${JSON.stringify(sIn.gap)} (mm, deg, dy mm); ${sIn.placed}/${sIn.total}${sIn.end ? " END" : ""}; ${sIn.v}`);
    console.log(`ℹ E03's seat by today's rules: ${captured ? "CAPTURED" : "NOT captured"} — the nearest it came: ${best.mm} mm from its goal (${best.dy} mm above it), ${best.deg}° off (the orbited piece's margins: 10 mm, the angle's own) [${best.at}]`);
    await shot("2_e03_tried");
  }
  ws.close();
} catch (e) {
  fails++;
  console.error("PROBE ERROR", e);
} finally {
  kill();
  for (let i = 0; i < 6; i++) { try { rmSync(prof, { recursive: true, force: true }); break; } catch { spawnSync(process.execPath, ["-e", "setTimeout(() => {}, 500)"]); } }
  clearTimeout(watchdog);
  process.exit(fails === 0 ? 0 : 1);
}
