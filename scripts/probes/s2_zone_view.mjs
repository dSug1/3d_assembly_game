// ⭐⭐ (2026-12-03, his report: *"during the piece roll, the isometric view changes"* — `Claude/30_OBJECTS_3D/spec/SCENE_2_REWORK.md` §4.10,
// `SCENE_WORKFLOW.md` §10.3 C16) `Scene_2`'s VIEW THROUGH THE PIECE ZONE'S GESTURES: the case held from boot, an oblique view (a drag on empty space,
// `PRE` px), then a ROLL (A + drag in the zone) and a TURN (a drag in the zone), each `DXPX` px over 48 frames — the camera read every frame.
// FAIL: the camera moved over 1 mm while a gesture ran (OUT, TURNING — R5; from the last frame before it). Reported: the camera's distance after it (the ease back, C16).
// DETERMINISTIC (the replay probe's virtual clock). Chrome's profile with its TEMP inside, removed in `finally`; a watchdog.
//   URL=…  PRE=-40  DXPX=480  SHOTS=<dir> (optional)
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const URL = process.env.URL;
const port = 9300 + Math.floor(Math.random() * 600);
const prof = join(tmpdir(), `replay_probe_profile_zoneview_${process.pid}`);
const profTmp = join(prof, "tmp");
mkdirSync(profTmp, { recursive: true });
const QUIET = ["--disable-component-update", "--disable-background-networking", "--no-first-run", "--no-default-browser-check", "--disable-default-apps", "--disable-extensions", "--disable-sync", "--disable-breakpad", "--metrics-recording-only"];
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--disable-gpu", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", `--remote-debugging-port=${port}`, "--window-size=1200,800", `--user-data-dir=${prof}`, ...QUIET, "about:blank"], { stdio: "ignore", env: { ...process.env, TEMP: profTmp, TMP: profTmp } });
const kill = () => { if (chrome.pid !== undefined) spawnSync("taskkill", ["/PID", String(chrome.pid), "/T", "/F"], { stdio: "ignore" }); };
const watchdog = setTimeout(() => { kill(); try { rmSync(prof, { recursive: true, force: true }); } catch {} process.exit(2); }, 6 * 60_000);
watchdog.unref();
const CLOCK = `(() => { let T = 1000; const q = []; let id = 0;
  performance.now = () => T; Date.now = () => 1.7e12 + T;
  window.requestAnimationFrame = (cb) => { q.push(cb); return ++id; }; window.cancelAnimationFrame = () => {};
  window.__step = (n) => { for (let i = 0; i < n; i++) { T += 1000 / 60; const cbs = q.splice(0); for (const cb of cbs) { try { cb(T); } catch (e) { window.__stepErr = String(e); } } } return T; }; })();`;


const STATE = `(() => { const st = window.__st, c = st.camera, t = c.getTarget(), pt = st.pieceTurn;
  return { cam: [c.position.x, c.position.y, c.position.z], tgt: [t.x, t.y, t.z], phase: pt.phase, zone: pt.zone ? pt.zone.mode + (pt.zone.committed ? "+" : "") : null, hold: pt.picHold ? +pt.picHold.w.toFixed(3) : null, g: st.asmGizmo, L: st.asmLook, oc: [st.orbitCentreM.x, st.orbitCentreM.y, st.orbitCentreM.z], yaw: st.boxOrbit ? st.boxOrbit.yaw : null, v: st.boxOrbit ? st.boxOrbit.v : null, oyaw: st.orbit.yaw, ov: st.orbit.elevation }; })()`;

let fails = 0;
try {
  let targets = null;
  for (let i = 0; i < 60 && !targets; i++) { await sleep(250); try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); } catch {} }
  const page = targets.find((t) => t.type === "page");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r, { once: true }));
  let id = 0; const pending = new Map();
  ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } });
  const send = (method, params = {}) => new Promise((resolve) => { const i = ++id; pending.set(i, resolve); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const r = await send("Runtime.evaluate", { returnByValue: true, awaitPromise: true, expression: expr }); if (r?.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 700)); return r?.result?.value; };
  const shot = async (name) => { if (!process.env.SHOTS) return; const r = await send("Page.captureScreenshot", { format: "png" }); mkdirSync(process.env.SHOTS, { recursive: true }); writeFileSync(join(process.env.SHOTS, `${name}.png`), Buffer.from(r.data, "base64")); };
  await send("Runtime.enable"); await send("Page.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", { source: CLOCK });
  await send("Page.navigate", { url: URL });
  let held = null;
  for (let i = 0; i < 900 && held !== "E02"; i++) { await sleep(40); held = await ev(`(() => { try { if (window.__step) window.__step(4); const s = window.__st; return s && s.greenBox && s.asmWorldMap && s.modelHooks ? s.greenBox.name : null; } catch (e) { return null; } })()`); }
  if (held !== "E02") throw new Error("the case not held from boot");
  await ev(`[...document.querySelectorAll('pre[data-role="error"]')].forEach((x) => x.remove())`);
  await ev(`window.__step(90)`);
  const mouse = async (type, x, y, buttons) => send("Input.dispatchMouseEvent", { type, x, y, button: "left", buttons, clickCount: 1 });
  const key = (type, k) => send("Input.dispatchKeyEvent", { type, key: k, code: `Key${k.toUpperCase()}`, windowsVirtualKeyCode: k.toUpperCase().charCodeAt(0), text: type === "keyDown" ? k : undefined });
  const PRE = +(process.env.PRE ?? -40);
  if (PRE !== 0) { await mouse("mousePressed", 150, 640, 1); await ev("window.__step(2)"); for (let j = 1; j <= 30; j++) { await mouse("mouseMoved", 150, 640 - (PRE * j) / 30, 1); await ev("window.__step(1)"); } await mouse("mouseReleased", 150, 640 - PRE, 0); }
  await ev("window.__step(240)");
  const gR = +(await ev("window.__st.cfg.pieceRollGain"));
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const gesture = async (mode) => {
    const c = await ev(`(() => { const st = window.__st, b = st.greenBox; b.computeWorldMatrix(true); const p = b.getBoundingInfo().boundingSphere.centerWorld; const V = st.camera.position.constructor; const M = st.camera.getViewMatrix().constructor;
      const e = st.engine; const s = V.Project(p, M.Identity(), st.scene.getTransformMatrix(), st.camera.viewport.toGlobal(e.getRenderWidth(), e.getRenderHeight())); const r = e.getRenderingCanvas().getBoundingClientRect(); const k = r.width / e.getRenderWidth(); return [r.left + s.x * k, r.top + s.y * k]; })()`);
    const DX = Math.round(+(process.env.DXPX ?? 480) / (mode === "roll" ? gR : 8));
    const log = [];
    const rec = async (tag) => { const s = await ev(STATE); log.push({ tag, ...s }); return s; };
    const s0 = await rec("rest"); await shot(`${mode}_a_rest`);
    if (mode === "roll") { await key("keyDown", "a"); await ev("window.__step(1)"); }
    await mouse("mousePressed", c[0], c[1], 1); await ev("window.__step(1)"); await rec("press");
    for (let j = 1; j <= 48; j++) { await mouse("mouseMoved", c[0] + (DX * j) / 48, c[1], 1); await ev("window.__step(1)"); await rec(`m${j}`); if (j % 16 === 0) await shot(`${mode}_b${j}`); }
    await mouse("mouseReleased", c[0] + DX, c[1], 0); await ev("window.__step(1)");
    if (mode === "roll") await key("keyUp", "a");
    for (let j = 1; j <= 90; j++) { await ev("window.__step(1)"); await rec(`r${j}`); }
    await shot(`${mode}_c_after`);
    // ⭐ from the last frame before the gesture (its commit's jump caught); the press before the commit reported apart
    const i0 = log.findIndex((f) => f.phase === "OUT" || f.phase === "TURNING");
    const base = i0 > 0 ? log[i0 - 1] : s0;
    const during = log.filter((f) => f.phase === "OUT" || f.phase === "TURNING");
    const moved = during.reduce((m, f) => Math.max(m, dist(f.cam, base.cam)), 0) * 1000;
    const pre = dist(base.cam, s0.cam) * 1000;
    let stepMax = 0; for (let i = 1; i < log.length; i++) stepMax = Math.max(stepMax, dist(log[i].cam, log[i - 1].cam) * 1000);
    const r = (f) => dist(f.cam, f.tgt) * 1000;
    const seen = [...new Set(log.map((f) => `${f.zone ?? "-"}/${f.phase}`))].join(" ");
    if (process.env.DIAG) for (const f of log) console.log(`   ${mode} ${f.tag.padEnd(5)} ${(f.zone ?? "-").padEnd(6)} ${f.phase.padEnd(8)} the camera ${(dist(f.cam, s0.cam) * 1000).toFixed(2).padStart(8)} mm from rest, r ${r(f).toFixed(1)}, the target ${(dist(f.tgt, s0.tgt) * 1000).toFixed(2)} mm, hold ${f.hold}${process.env.DIAG === '2' ? `  g ${(dist(f.g, s0.g) * 1000).toFixed(2)} L ${(dist(f.L, s0.L) * 1000).toFixed(2)} oc ${(dist(f.oc, s0.oc) * 1000).toFixed(2)} mm, boxOrbit Δyaw ${((f.yaw - s0.yaw) * 180 / Math.PI).toFixed(3)}° Δv ${(f.v - s0.v).toExponential(2)}, orbit Δyaw ${((f.oyaw - s0.oyaw) * 180 / Math.PI).toFixed(3)}° Δv ${(f.ov - s0.ov).toExponential(2)}` : ''}`);
    const ok = during.length > 10 && moved <= 1;
    if (!ok) fails++;
    console.log(`${ok ? "✅" : "❌"} ${mode}: the camera moved ${moved.toFixed(2)} mm while the gesture ran (${during.length} frames, ≤ 1 mm; before its commit ${pre.toFixed(2)} mm); its distance ${r(s0).toFixed(1)} → ${r(log[log.length - 1]).toFixed(1)} mm after it, the largest step a frame ${stepMax.toFixed(2)} mm; seen ${seen}`);
  };
  await gesture("roll");
  await ev("window.__step(120)");
  await gesture("turn");
} catch (e) { console.error("ERR", e); fails++; }
finally { clearTimeout(watchdog); kill(); for (let i = 0; i < 6; i++) { try { rmSync(prof, { recursive: true, force: true }); break; } catch { await sleep(500); } } }
process.exit(fails ? 1 : 0);
