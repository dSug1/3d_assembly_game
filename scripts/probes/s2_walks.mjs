// ⭐⭐ `Scene_2`'s WALKS (2026-12-02, his word: *"make several paths of rotations of piece and orbit at various distances and alignment of resting face
// and attempts to seat the piece and check for other bugs"* — `Claude/30_OBJECTS_3D/spec/SCENE_2_REWORK.md` §4.7). A DETERMINISTIC headless run (the
// replay probe's virtual clock: the same frames on every run, whatever the machine): the held case from boot, then legs — the orbit far out (dx, dy),
// the approach in (A + drag), the orbit close in round the plinth (its long sides, its rounded corners, its top), the piece turned far and close, its
// faces tapped, a seat tried — every frame recorded; per leg the anomalies a player would feel:
//   * a STALL — the finger moves, the gizmo does not (≤ 0.05 mm a frame); the gizmo's travel per finger pixel (mm/px) far against close;
//   * a JUMP — the gizmo over 50 mm in a frame; the view turned over 8° in a frame; the camera ROLLED (its up off the world's vertical) on a face
//     that is not level;
//   * the orbit at its LIMIT; the tilt made / not made close in; NaN; an exception; the piece INTO a part (its gap under 0).
//   URL=http://127.0.0.1:5191/?sceneIndex=3&bootAnimOn=0&idleOrbitOn=0 [REC=<file.json>] node scripts/probes/s2_walks.mjs
//   (scripts/probes/s2_walks.sh starts a dev server and stops it — the runbook: scripts/probes/ORBIT_GATES.md §8)
import { guardProbe } from "./probe_guard.mjs";
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const URL = process.env.URL ?? "http://127.0.0.1:5191/?sceneIndex=3&bootAnimOn=0&idleOrbitOn=0";
const port = 9300 + Math.floor(Math.random() * 600);
const prof = join(tmpdir(), `replay_probe_profile_s2walks_${process.pid}`);
const profTmp = join(prof, "tmp");
mkdirSync(profTmp, { recursive: true });
const QUIET = ["--disable-component-update", "--disable-background-networking", "--no-first-run", "--no-default-browser-check", "--disable-default-apps", "--disable-extensions", "--disable-sync", "--disable-breakpad", "--metrics-recording-only"];
const chrome = spawn(process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--disable-gpu", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", `--remote-debugging-port=${port}`, "--window-size=1200,800", `--user-data-dir=${prof}`, ...QUIET, "about:blank"], { stdio: "ignore", env: { ...process.env, TEMP: profTmp, TMP: profTmp } });
const kill = () => { if (process.platform === "win32" && chrome.pid !== undefined) spawnSync("taskkill", ["/PID", String(chrome.pid), "/T", "/F"], { stdio: "ignore" }); else chrome.kill(); };
const MS = (+(process.env.WATCHDOG_MIN ?? 0) || 12) * 60_000; // ⭐ (2026-12-04) WATCHDOG_MIN: a loaded machine (two worktrees' batches at once) needs more
const watchdog = setTimeout(() => { console.error("WATCHDOG"); kill(); try { rmSync(prof, { recursive: true, force: true }); } catch {} process.exit(2); }, MS);
watchdog.unref();
guardProbe({ chromePid: chrome.pid, prof, ms: MS + 30_000 });

const CLOCK = `(() => { let T = 1000; const q = []; let id = 0;
  performance.now = () => T; Date.now = () => 1.7e12 + T;
  window.requestAnimationFrame = (cb) => { q.push(cb); return ++id; }; window.cancelAnimationFrame = () => {};
  window.__step = (n) => { for (let i = 0; i < n; i++) { T += 1000 / 60; const cbs = q.splice(0); for (const cb of cbs) { try { cb(T); } catch (e) { window.__stepErr = String(e); } } if (window.__frame) window.__frame(); } return T; }; })();`;
// every frame: [leg, finger moving, cam xyz, target xyz, up xyz, yaw, elevation, atLimit, gizmo xyz, gizmo normal xyz, approach, tilt id, auto, a turn runs,
// the dy hold, the piece's anchor xyz, the turn's phase, the gap (m)]; the verdict kept when it changes
const RECORD = `(() => { const st = window.__st; window.__rec = []; window.__verdicts = []; window.__leg = "boot"; window.__moving = 0; let lastV = "";
  const C = window.__C, W = window.__W, O = window.__O;
  window.__drags = 0; window.__dragDv = 0; { const o = st.orbit, d0 = o.drag.bind(o); o.drag = (a, b) => { window.__drags++; window.__dragDv += Math.abs(b); d0(a, b); }; }
  window.__frame = () => { try { const c = st.camera, t = c.getTarget(), u = c.upVector, g = st.asmGizmoAt, n = st.gizmoNormal, a = st.pieceAnchor, gb = st.greenBox;
    let gap = NaN; try { if (gb) { const p = gb.position, r = gb.rotationQuaternion; const world = O.setWorldPlacement(st.world, gb.name, { position: [p.x, p.y, p.z], orientation: [r.w, r.x, r.y, r.z] }); gap = C.nearestObstacle(world, gb.name, W.pieceCollisionSetup(st), 0.3).gapM; } } catch (e) {}
    window.__rec.push([window.__leg, window.__moving, c.position.x, c.position.y, c.position.z, t.x, t.y, t.z, u.x, u.y, u.z, st.orbit.yaw, st.orbit.elevation, st.orbit.atLimit ? 1 : 0,
      ...(g ? g : [NaN, NaN, NaN]), ...(n ? n : [NaN, NaN, NaN]), st.approach, st.asmTilt ? st.asmTilt.id : 0, st.asmTiltAuto ? 1 : 0, st.asmZoneMix ? 1 : 0, st.asmEdgeHold ? 1 : 0,
      ...(a ? a : [NaN, NaN, NaN]), st.pieceTurn ? st.pieceTurn.phase : "-", gap, window.__drags, window.__dragDv, (() => { const q = st.asmSquare; if (!q || !q.n || !q.target || !(q.q > 0.5)) return 0; const d = q.n[0] * q.target[0] + q.n[1] * q.target[1] + q.target[2] * q.n[2]; return d < Math.cos((0.5 * Math.PI) / 180) ? 1 : 0; })(), st.asmTilt ? (st.asmTilt.exit ? 1 : 0) + (st.asmTilt.off ? 2 : 0) : -1, st.asmSquare && st.asmSquare.target ? st.asmSquare.target.map((x) => +x.toFixed(3)).join(",") : "-", st.asmSquare && st.asmSquare.n ? st.asmSquare.n.map((x) => +x.toFixed(3)).join(",") : "-"]);
    const v = String(st.lastVerdict ?? ""); if (v !== lastV) { lastV = v; window.__verdicts.push([window.__rec.length, window.__leg, v.slice(0, 160)]); }
  } catch (e) { window.__recErr = String(e); } }; return true; })()`;

let fails = 0;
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
  globalThis.__lastEv = ev;
  await send("Runtime.enable");
  await send("Page.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", { source: CLOCK });
  await send("Page.navigate", { url: URL });
  // the boot: frames stepped until the case is held and the plinth's map is built (the model loads by fetch; its import runs in frames)
  let held = null;
  for (let i = 0; i < 900 && held !== "E02"; i++) { await sleep(40); held = await ev(`(() => { try { if (window.__step) window.__step(4); const s = window.__st; return s && s.greenBox && s.asmWorldMap ? ${process.env.ANYHELD ? '"E02"' : "s.greenBox.name"} : null; } catch (e) { return null; } })()`); }
  if (held !== "E02" && !process.env.ANYHELD) throw new Error(`Scene_2 did not boot with the case held (${held})`);
  await ev(`[...document.querySelectorAll('pre[data-role="error"]')].forEach((x) => x.remove())`);
  await ev(`(async () => { window.__C = await import("/src/core/collision.ts"); window.__W = await import("/src/render/collision_wiring.ts"); window.__O = await import("/src/core/object_model.ts"); return true; })()`);
  await step(240);
  await ev(RECORD);
  const S = async () => JSON.parse(await ev(`(() => { const s = window.__st, g = s.asmGizmoAt, n = s.gizmoNormal, b = s.greenBox.getBoundingInfo().boundingBox.centerWorld;
    const m = s.scene.getTransformMatrix().m, r = s.canvas.getBoundingClientRect(); const px = (w) => { const x = w[0] * m[0] + w[1] * m[4] + w[2] * m[8] + m[12], y = w[0] * m[1] + w[1] * m[5] + w[2] * m[9] + m[13], ww = w[0] * m[3] + w[1] * m[7] + w[2] * m[11] + m[15]; return [r.left + ((x / ww + 1) / 2) * r.width, r.top + ((1 - y / ww) / 2) * r.height]; };
    const c = s.camera.position, t = s.camera.getTarget();
    return JSON.stringify({ ap: s.approach, auto: !!s.asmTiltAuto, tilt: s.asmTilt ? s.asmTilt.id : 0, el: s.orbit.elevation, lim: !!s.orbit.atLimit, g, n, piece: px([b.x, b.y, b.z]), gpx: g ? px(g) : null,
      r: Math.hypot(c.x - t.x, c.y - t.y, c.z - t.z), phase: s.pieceTurn ? s.pieceTurn.phase : null, seated: s.goalCommit ? s.goalCommit.count : null, v: String(s.lastVerdict ?? "").slice(0, 140) }); })()`));
  const arrJ = async (e) => JSON.parse(await ev(`JSON.stringify(${e})`));
  const mouse = (type, x, y, buttons, clickCount = 1) => send("Input.dispatchMouseEvent", { type, x, y, button: "left", buttons, clickCount });
  const keyA = (down) => send("Input.dispatchKeyEvent", down ? { type: "rawKeyDown", key: "a", code: "KeyA", windowsVirtualKeyCode: 65, nativeVirtualKeyCode: 65 } : { type: "keyUp", key: "a", code: "KeyA", windowsVirtualKeyCode: 65 });
  let CL = [5, 5, 1195, 795];
  const clamp = (x, y) => [Math.max(CL[0], Math.min(CL[2], x)), Math.max(CL[1], Math.min(CL[3], y))];
  // one drag of n frames (dx, dy px a frame) from (x, y); `a` the approach's key held; `until` stops it early (read every 4 frames)
  const drag = async (leg, x, y, dx, dy, n, a = false, until = null) => {
    await ev(`window.__leg = "${leg}"`);
    if (a) await keyA(true);
    await mouse("mousePressed", x, y, 1); await step(2);
    await ev("window.__moving = 1");
    let hit = false;
    for (let k = 0; k < n && !hit; k++) {
      [x, y] = clamp(x + dx, y + dy);
      await mouse("mouseMoved", x, y, 1); await step(1);
      if (until && k % 4 === 3) hit = until(await S());
    }
    await ev("window.__moving = 0");
    await mouse("mouseReleased", x, y, 0);
    if (a) await keyA(false);
    await step(40);
    return hit;
  };
  const tap = async (leg, x, y) => { await ev(`window.__leg = "${leg}"`); await mouse("mousePressed", x, y, 1); await step(3); await mouse("mouseReleased", x, y, 0); await step(60); };
  // an empty point of the glass: the corner of the window farthest from the piece and the gizmo
  const empty = async () => { const s = await S(); const [L, T, Rr, B] = R0; const cs = [[L + 60, B - 40], [Rr - 60, B - 40], [L + 60, (T + B) / 2], [Rr - 60, (T + B) / 2]]; const far = (p) => Math.min(Math.hypot(p[0] - s.piece[0], p[1] - s.piece[1]), s.gpx ? Math.hypot(p[0] - s.gpx[0], p[1] - s.gpx[1]) : 1e9); return cs.reduce((b, p) => (far(p) > far(b) ? p : b)); };
  // a drag's start on empty glass for its direction (room to move; at least 300 px from the piece on the glass)
  // ⛔ (2026-12-02 night) a press outside the CANVAS (the headless window is taller than it) lands on <html>: nothing — the rectangle read from the page
  const R0 = await arrJ("(() => { const r = window.__st.canvas.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })()");
  console.log(`  the canvas: ${R0.map((v) => Math.round(v)).join(", ")}`);
  CL = [R0[0] + 3, R0[1] + 3, R0[2] - 3, R0[3] - 3];
  const startFor = async (dx, dy) => { const s = await S(); const [L, T, Rr, B] = R0;
    const y = dy > 0 ? T + 40 : dy < 0 ? B - 20 : (T + B) / 2 + 150; let x = dx > 0 ? L + 40 : dx < 0 ? Rr - 40 : s.piece[0] < (L + Rr) / 2 ? Rr - 120 : L + 120;
    if (Math.hypot(x - s.piece[0], y - s.piece[1]) < 250) x = s.piece[0] < (L + Rr) / 2 ? Rr - 20 : L + 20; return [x, y]; };
  const orbit = async (leg, dx, dy, n, a = false, until = null) => { const [x, y] = await startFor(dx, dy); return drag(leg, x, y, dx, dy, n, a, until); };
  const s0 = await S();
  console.log(`${URL}\n  boot: the case held, approach ${s0.ap.toFixed(3)}, r ${(s0.r * 1000).toFixed(0)} mm, elevation ${s0.el.toFixed(2)}, the gizmo ${s0.g ? s0.g.map((v) => (v * 1000).toFixed(0)).join(",") : "-"} n ${s0.n ? s0.n.map((v) => v.toFixed(2)).join(",") : "-"}`);

  if (process.env.DIAG === "trap") {
    for (let k = 0; k < 2; k++) await orbit("diag.down", 0, 5, 75);
    await ev(`(() => { const o = window.__st.orbit; window.__calls = []; const d0 = o.drag.bind(o), r0 = o.reset.bind(o);
      o.drag = (a, b) => { window.__calls.push(["drag", +a.toFixed(5), +b.toFixed(5), +o.elevation.toFixed(4)]); d0(a, b); window.__calls.push(["→v", +o.elevation.toFixed(4)]); };
      o.reset = (y, v) => { window.__calls.push(["reset", +y.toFixed(4), +v.toFixed(4), String(new Error().stack).replace(/[ ]+/g, " ").slice(6, 260)]); r0(y, v); }; return true; })()`);
    console.log("  at the bottom:", JSON.stringify(await S()).slice(0, 400), "start", JSON.stringify(await startFor(0, -5)));
    await ev(`(() => { window.__pe = []; for (const t of ["pointerdown", "pointermove", "pointerup"]) window.addEventListener(t, (e) => { if (window.__pe.length < 12) window.__pe.push([t, Math.round(e.clientX), Math.round(e.clientY), e.target && e.target.tagName, e.defaultPrevented]); }, true);
      const st = window.__st; window.__zoneLog = []; const f0 = window.__frame; window.__frame = () => { f0 && f0(); if (window.__zoneLog.length < 6) window.__zoneLog.push([st.pieceTurn.phase, st.pieceTurn.zone ? st.pieceTurn.zone.mode : null, String(st.lastVerdict).slice(0, 80), st.router ? st.router.all().length : -1]); }; return true; })()`);
    await orbit("diag.up", 0, -5, 20);
    console.log("  pointer events:", JSON.stringify(await ev("window.__pe")));
    console.log("  per frame (phase, zone, verdict, pointers):", JSON.stringify(await ev("window.__zoneLog")));
    const calls = await ev("window.__calls");
    console.log("  calls during the dy up at the bottom (" + calls.length + "):");
    for (const c of calls.slice(0, 40)) console.log("   " + JSON.stringify(c).slice(0, 260));
    throw new Error("DIAG done");
  }
  if (process.env.DIAG === "bottom") {
    const st2 = async () => JSON.parse(await ev(`(() => { const s = window.__st; return JSON.stringify({ v: +s.orbit.elevation.toFixed(4), yaw: +s.orbit.yaw.toFixed(3), g: s.asmGizmoAt ? s.asmGizmoAt.map((x) => +(x * 1000).toFixed(0)) : null, n: s.gizmoNormal ? s.gizmoNormal.map((x) => +x.toFixed(2)) : null, up: [s.camera.upVector.x, s.camera.upVector.y, s.camera.upVector.z].map((x) => +x.toFixed(2)), hold: !!s.asmEdgeHold, mix: !!s.asmZoneMix, v2: String(s.lastVerdict).slice(0, 110) }); })()`));
    for (let k = 0; k < 4; k++) { await orbit("diag.down", 0, 5, 75); console.log("  down", k, JSON.stringify(await st2())); }
    for (let k = 0; k < 4; k++) { await orbit("diag.up", 0, -5, 75); console.log("  up  ", k, JSON.stringify(await st2())); }
    throw new Error("DIAG done");
  }
  if (process.env.DIAG) {
    const yaw = async () => JSON.parse(await ev(`(() => { const s = window.__st; return JSON.stringify({ yaw: s.orbit.yaw, v: s.orbit.elevation, q: s.asmMapQ ?? null, g: s.asmGizmoAt, gainP: s.cfg.boxGainPitch, gainY: s.cfg.boxGainYaw, zone: s.asmZone ? s.asmZone.zone.orientation : null, hold: s.asmEdgeHold, tilt: s.asmTilt ? s.asmTilt.id : 0, topPause: s.topPause, pieceOrbit: s.orbitPieceKind, asm: s.asm ? true : false, held: s.greenBox ? s.greenBox.name : null, v2: String(s.lastVerdict).slice(0, 120) }); })()`));
    console.log("  before", JSON.stringify(await yaw()));
    await drag("diag.dx", 600, 700, 6, 0, 40);
    console.log("  after dx", JSON.stringify(await yaw()), JSON.stringify(await S()));
    await drag("diag.dy", 600, 700, 0, -5, 40);
    console.log("  after dy", JSON.stringify(await yaw()), JSON.stringify(await S()));
    for (let k = 0; k < 3; k++) { await orbit("diag.dydown", 0, 5, 70); console.log("  after dy DOWN", k, JSON.stringify(await yaw())); }
    throw new Error("DIAG done");
  }
  // ── the legs: a player's itinerary (drags of ~120 px) ──
  // ⭐ (2026-12-04, `SCENE_2_REWORK.md` §4.12) the top read by the BOOT's normal (the boot holds the gizmo at the top's pole) — ⛔ by the sign of n_y
  // (the normal read INWARD before §4.9's fix: the top n_y −1): with the outward normal `onTop` met the BOTTOM — every close-in leg ran under the floor
  const TOP = s0.n && s0.n[1] > 0 ? 1 : -1;
  const onTop = (s) => s.n && TOP * s.n[1] > 0.99, onSide = (s) => s.n && Math.abs(s.n[1]) < 0.1;
  let e = await empty();
  // far out, from the boot (the top's pole): a dx there, off the pole, round the top, down onto a side, along it round the corners, back up
  await orbit("far.top.dx", 4, 0, 30);
  await orbit("far.top.dy.off", 0, 3, 30);
  await orbit("far.top.dx2", -4, 0, 40);
  await orbit("far.to.side", 0, 3, 60, false, onSide);
  await orbit("far.side.dx", 4, 0, 60);
  await orbit("far.side.dx.back", -4, 0, 60);
  await orbit("far.side.up", 0, -3, 60, false, onTop);
  // the piece turned far out: a drag started ON it, each way, released (snapped onto a quad)
  for (const [k, d] of [["right", [5, 0]], ["down", [0, 5]], ["diag", [4, -3]]]) { const s = await S(); await drag(`far.turn.${k}`, s.piece[0], s.piece[1], d[0], d[1], 24); await step(60); }
  // which way is IN (the approach's key and a short drag up)
  e = await empty();
  const a0 = (await S()).ap; await drag("probe.in", e[0], (R0[1] + R0[3]) / 2, 0, -5, 12, true); const inDy = (await S()).ap < a0 - 1e-6 ? -1 : 1;
  // the approach in on the top, until close in (the automatic tilt's latch)
  let auto = (await S()).auto;
  for (let i = 0; i < 8 && !auto; i++) { e = await empty(); auto = await drag("close.approach.in", e[0], inDy < 0 ? R0[3] - 20 : R0[1] + 40, 0, inDy * 5, 140, true, (s) => s.auto); }
  const s1 = await S();
  console.log(`  close in: ${auto} — approach ${s1.ap.toFixed(3)}, r ${(s1.r * 1000).toFixed(0)} mm, tilt ${s1.tilt}, the gizmo n ${s1.n ? s1.n.map((v) => v.toFixed(2)).join(",") : "-"}, elevation ${s1.el.toFixed(2)}${s1.lim ? " (LIMIT)" : ""}`);
  // close in on the top: dx, dy both ways; then over its rim onto a side, along it round the corners, down toward its foot, back up onto the top
  await orbit("close.top.dx", 4, 0, 40);
  await orbit("close.top.dy.down", 0, 3, 40);
  await orbit("close.top.dy.up", 0, -3, 40);
  await orbit("close.top.dx.left", -4, 0, 40);
  await orbit("close.to.side", 0, 3, 80, false, onSide);
  await orbit("close.side.dx", 4, 0, 60);
  await orbit("close.side.dx.back", -4, 0, 90);
  await orbit("close.side.dy.down", 0, 3, 30);
  await orbit("close.side.up", 0, -3, 80, false, onTop);
  await orbit("close.top.dy.more", 0, -3, 40);
  // the piece turned close in (it steps back to turn)
  for (const [k, d] of [["right", [5, 0]], ["up", [0, -5]]]) { const s = await S(); await drag(`close.turn.${k}`, s.piece[0], s.piece[1], d[0], d[1], 24); await step(60); }
  // its faces tapped (a single tap rests the tapped face), round its centre on the glass; then a DOUBLE tap: one face, one turn (C9)
  for (const [k, o] of [["c", [0, 0]], ["l", [-25, 0]], ["r", [25, 0]], ["u", [0, -25]]]) { const s = await S(); await tap(`close.tap.${k}`, s.piece[0] + o[0], s.piece[1] + o[1]); }
  { const s = await S(); await ev(`window.__leg = "close.doubletap"`); const [x, y] = [s.piece[0] + 20, s.piece[1]];
    await mouse("mousePressed", x, y, 1); await step(3); await mouse("mouseReleased", x, y, 0); await step(6); await mouse("mousePressed", x, y, 1, 2); await step(3); await mouse("mouseReleased", x, y, 0, 2); await step(90); }
  // ⭐ (2026-12-04) SKIPSEAT=1: the walks without the seat and the way out (the close-in study's runs)
  if (!process.env.SKIPSEAT) {
  // a seat tried: the gizmo onto the top's middle (dy up into the pole), the approach all the way in
  for (let i = 0; i < 4; i++) { if (await orbit("seat.to.top", 0, -3, 60, false, (s) => onTop(s) && Math.hypot(s.g[0], s.g[2]) < 0.06)) break; }
  if (process.env.STOPSEAT) throw new Error("STOPSEAT");
  const before = await S();
  for (let i = 0; i < 6; i++) { e = await empty(); if (await drag("seat.approach", e[0], inDy < 0 ? R0[3] - 20 : R0[1] + 40, 0, inDy * 4, 150, true, (s) => s.seated > before.seated)) break; }
  const s9 = await S();
  console.log(`  seat tried: placed ${before.seated} → ${s9.seated}; ${s9.v}`);
  // out again, far
  for (let i = 0; i < 6 && (await S()).auto; i++) { e = await empty(); await drag("far.approach.out", e[0], inDy < 0 ? R0[1] + 40 : R0[3] - 20, 0, -inDy * 5, 140, true, (s) => !s.auto); }
  }
  // ── the analysis ──
  const R = await ev("window.__rec");
  const V = await ev("window.__verdicts");
  const err = await ev("window.__recErr ?? window.__stepErr ?? null");
  const ang = (a, b) => (Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * 180) / Math.PI;
  const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]); return l > 1e-12 ? v.map((x) => x / l) : [0, 0, 0]; };
  const legs = new Map();
  for (let i = 1; i < R.length; i++) {
    const f = R[i], p = R[i - 1];
    if (f[0] !== p[0]) continue;
    const L = legs.get(f[0]) ?? { frames: 0, moving: 0, stall: 0, g: 0, gMax: 0, turnMax: 0, rollOff: 0, limit: 0, nan: 0, tilts: new Set(), faces: new Set(), rMin: Infinity, rMax: 0, gapMin: Infinity, hold: 0, mix: 0 };
    L.frames++;
    const g1 = [f[14], f[15], f[16]], g0 = [p[14], p[15], p[16]];
    const dg = Math.hypot(g1[0] - g0[0], g1[1] - g0[1], g1[2] - g0[2]) * 1000;
    if (!(dg === dg)) L.nan++; else { L.g += dg; L.gMax = Math.max(L.gMax, dg); }
    if (f[1] === 1) { L.moving++; if (dg === dg && dg < 0.05) L.stall++; }
    const look1 = unit([f[5] - f[2], f[6] - f[3], f[7] - f[4]]), look0 = unit([p[5] - p[2], p[6] - p[3], p[7] - p[4]]);
    L.turnMax = Math.max(L.turnMax, ang(look0, look1));
    // the camera's up against the world's vertical, in the picture: the roll of the view (0 when upright; a level face is free)
    const up = unit([f[8], f[9], f[10]]), lk = look1, k = up[0] * lk[0] + up[1] * lk[1] + up[2] * lk[2];
    const upP = unit([up[0] - k * lk[0], up[1] - k * lk[1], up[2] - k * lk[2]]), k2 = lk[1], vP = unit([-k2 * lk[0], 1 - k2 * lk[1], -k2 * lk[2]]);
    if (Math.abs(f[18]) < 0.9 && Math.abs(lk[1]) < 0.95) L.rollOff = Math.max(L.rollOff, ang(upP, vP));
    if (f[13] === 1) L.limit++;
    if (f[21]) L.tilts.add(f[21]);
    if (f[24]) L.hold++;
    if (f[23]) L.mix++;
    if (f[17] === f[17]) L.faces.add(`${Math.round(f[17] * 100) / 100},${Math.round(f[18] * 100) / 100},${Math.round(f[19] * 100) / 100}`);
    const r = Math.hypot(f[2] - f[5], f[3] - f[6], f[4] - f[7]) * 1000; L.rMin = Math.min(L.rMin, r); L.rMax = Math.max(L.rMax, r);
    if (f[29] === f[29]) L.gapMin = Math.min(L.gapMin, f[29] * 1000);
    legs.set(f[0], L);
  }
  console.log(`\n  leg                  frames moving STALL  gizmo mm  max/fr  view°/fr roll°  LIMIT  tilt  hold mix  r mm (min–max)   gap min mm  faces (gizmo normals)`);
  const flags = [];
  for (const [name, L] of legs) {
    const fx = [...L.faces].slice(0, 6).join(" ");
    console.log(`  ${name.padEnd(20)} ${String(L.frames).padStart(5)} ${String(L.moving).padStart(6)} ${String(L.stall).padStart(5)} ${L.g.toFixed(0).padStart(9)} ${L.gMax.toFixed(1).padStart(7)} ${L.turnMax.toFixed(1).padStart(8)} ${L.rollOff.toFixed(0).padStart(5)} ${String(L.limit).padStart(6)} ${String([...L.tilts].join("/") || "-").padStart(5)} ${String(L.hold).padStart(4)} ${String(L.mix).padStart(3)}  ${L.rMin.toFixed(0)}–${L.rMax.toFixed(0)}`.padEnd(150) + ` ${L.gapMin === Infinity ? "-" : L.gapMin.toFixed(2)}  ${fx}`);
    if (L.moving > 10 && L.stall > 0.5 * L.moving) flags.push(`${name}: the gizmo STALLED in ${L.stall} of ${L.moving} frames of a moving finger`);
    if (L.gMax > 50) flags.push(`${name}: the gizmo JUMPED ${L.gMax.toFixed(0)} mm in a frame`);
    if (L.turnMax > 8) flags.push(`${name}: the view turned ${L.turnMax.toFixed(1)}° in a frame`);
    if (L.rollOff > 10) flags.push(`${name}: the view ROLLED ${L.rollOff.toFixed(0)}° off the world's vertical on a face that is not level`);
    if (L.nan > 0) flags.push(`${name}: ${L.nan} frames with no gizmo (NaN)`);
    if (L.gapMin < -0.5) flags.push(`${name}: the piece ${(-L.gapMin).toFixed(1)} mm INTO a part`);
  }
  console.log(`\n  the verdicts (each change; ${V.length}):`);
  for (const [f, leg, v] of V.slice(0, 80)) console.log(`   f${String(f).padStart(5)} ${leg.padEnd(20)} ${v}`);
  console.log(`\n  errors ${errors}, recErr ${err}`);
  if (errors > 0 || err) flags.push(`${errors} exceptions; ${err}`);
  console.log(flags.length === 0 ? "  NO ANOMALY FLAGGED" : `  ANOMALIES (${flags.length}):\n${flags.map((x) => "   ⚠ " + x).join("\n")}`);
  if (process.env.REC) writeFileSync(process.env.REC, JSON.stringify({ url: URL, legs: [...legs.keys()], R, V }));
  fails = flags.length;
  ws.close();
} catch (e) {
  fails++;
  console.error("PROBE ERROR", e);
  try { if (process.env.REC && globalThis.__lastEv) writeFileSync(process.env.REC, JSON.stringify({ url: URL, R: await globalThis.__lastEv("window.__rec"), V: await globalThis.__lastEv("window.__verdicts") })); } catch {}
} finally {
  kill();
  for (let i = 0; i < 6; i++) { try { rmSync(prof, { recursive: true, force: true }); break; } catch { spawnSync(process.execPath, ["-e", "setTimeout(() => {}, 500)"]); } }
  clearTimeout(watchdog);
  process.exit(fails === 0 ? 0 : 1);
}
