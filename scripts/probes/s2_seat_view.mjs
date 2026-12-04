// ⭐⭐ `Scene_2`'s VIEW AFTER THE SEAT (2026-12-03, his report: *"when the case is seated, the camera moves strangely to a tilted view"* —
// `Claude/30_OBJECTS_3D/spec/SCENE_2_REWORK.md` §4.8, `Claude/20_GAME_RULES/spec/SCENE_WORKFLOW.md` §10.3 C14). DETERMINISTIC (the replay probe's
// virtual clock): `Scene_2` booted with the case held (G0b), the case set ON its goal (as `pick_probe.mjs` does — the capture, the commit, the
// seat), then the frames of the camera's switch to the scene orbit and after: the view's ROLL (the camera's up on the glass against the world's
// vertical on the glass) each few frames, the level's end. FAIL: the view rolled over 1° once the switch is over.
//   URL=http://127.0.0.1:5191/?sceneIndex=3&bootAnimOn=0&idleOrbitOn=0&bootSeed=1 [SHOTS=<dir>] node scripts/probes/s2_seat_view.mjs
//   (scripts/probes/s2_seat_view.sh starts a dev server and stops it — the runbook: scripts/probes/ORBIT_GATES.md)
import { guardProbe } from "./probe_guard.mjs";
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const URL = process.env.URL ?? "http://127.0.0.1:5191/?sceneIndex=3&bootAnimOn=0&idleOrbitOn=0&bootSeed=1";
const port = 9300 + Math.floor(Math.random() * 600);
const prof = join(tmpdir(), `replay_probe_profile_s2seat_${process.pid}`);
const profTmp = join(prof, "tmp");
mkdirSync(profTmp, { recursive: true });
const QUIET = ["--disable-component-update", "--disable-background-networking", "--no-first-run", "--no-default-browser-check", "--disable-default-apps", "--disable-extensions", "--disable-sync", "--disable-breakpad", "--metrics-recording-only"];
const chrome = spawn(process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--disable-gpu", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", `--remote-debugging-port=${port}`, "--window-size=1200,800", `--user-data-dir=${prof}`, ...QUIET, "about:blank"], { stdio: "ignore", env: { ...process.env, TEMP: profTmp, TMP: profTmp } });
const kill = () => { if (process.platform === "win32" && chrome.pid !== undefined) spawnSync("taskkill", ["/PID", String(chrome.pid), "/T", "/F"], { stdio: "ignore" }); else chrome.kill(); };
const MS = 5 * 60_000;
const watchdog = setTimeout(() => { console.error("WATCHDOG"); kill(); try { rmSync(prof, { recursive: true, force: true }); } catch {} process.exit(2); }, MS);
watchdog.unref();
guardProbe({ chromePid: chrome.pid, prof, ms: MS + 30_000 });

const CLOCK = `(() => { let T = 1000; const q = []; let id = 0;
  performance.now = () => T; Date.now = () => 1.7e12 + T;
  window.requestAnimationFrame = (cb) => { q.push(cb); return ++id; }; window.cancelAnimationFrame = () => {};
  window.__step = (n) => { for (let i = 0; i < n; i++) { T += 1000 / 60; const cbs = q.splice(0); for (const cb of cbs) { try { cb(T); } catch (e) { window.__stepErr = String(e); } } } return T; }; })();`;
// the view's roll: the camera's up on the glass (its part across the view) against the world's vertical on the glass, in degrees
const VIEW = `(() => { const s = window.__st, c = s.camera, t = c.getTarget(), u = c.upVector;
  const f = [t.x - c.position.x, t.y - c.position.y, t.z - c.position.z]; const fl = Math.hypot(...f); const F = f.map((x) => x / fl);
  const onGlass = (v) => { const d = v[0] * F[0] + v[1] * F[1] + v[2] * F[2]; const w = [v[0] - d * F[0], v[1] - d * F[1], v[2] - d * F[2]]; const l = Math.hypot(...w); return l > 1e-9 ? w.map((x) => x / l) : null; };
  const a = onGlass([u.x, u.y, u.z]), b = onGlass([0, 1, 0]);
  const roll = a && b ? (Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * 180) / Math.PI : NaN;
  return { roll: +roll.toFixed(2), up: [u.x, u.y, u.z].map((x) => +x.toFixed(3)), elevDeg: +((Math.asin(-F[1]) * 180) / Math.PI).toFixed(1), held: s.greenBox ? s.greenBox.name : null,
    placed: s.goalCommit.count, total: s.goalCommit.total, end: s.levelEnd.result !== null, v: String(s.lastVerdict ?? "").slice(0, 90) }; })()`;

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
  const v0 = await ev(VIEW);
  console.log(`held, before the seat:  ${JSON.stringify(v0)}`);
  await shot("0_held");
  // the case set on its goal, 2 mm above it (as pick_probe.mjs): the capture pulls it in, commits it, the flow seats it
  await ev(`(() => { const st = window.__st, OM = window.__OM; const g = st.sceneSpec.final.bodies.find((b) => b.id === "E02"); const u = st.sceneSpec.unitM ?? 1;
    const q = Array.isArray(g.orientation) ? g.orientation : [1, 0, 0, 0]; // ("identity" in the scene's data)
    const at = { position: [g.position[0] * u, g.position[1] * u + 0.002, g.position[2] * u], orientation: q };
    st.orbitPiecePlaced = true; // ⚠ out of the piece orbit (as a capture makes it), else the orbit rewrites the held piece's pose every frame
    st.greenBox.position.set(...at.position); st.greenBox.rotationQuaternion.set(q[1], q[2], q[3], q[0]); st.world = OM.setLocalPlacement(st.world, "E02", at); return 1; })()`);
  if (process.env.DIAG) {
    await step(2);
    console.log("DIAG", await ev(`(() => { const st = window.__st, OM = window.__OM; const p = OM.worldPlacementOf(st.world, "E02"); const g = st.sceneSpec.final.bodies.find((b) => b.id === "E02");
      return JSON.stringify({ pose: p, goal: g, placedFlag: st.orbitPiecePlaced, pulls: st.goalPulls.size, stepErr: window.__stepErr ?? null, demo: st.demo !== null, start: st.sceneStartMs, v: st.lastVerdict }); })()`));
  }
  const rows = [];
  for (let f = 0; f <= 120; f += 4) { rows.push([f, await ev(VIEW)]); await step(4); }
  for (const [f, v] of rows) console.log(`  f${String(f).padStart(4)}  roll ${String(v.roll).padStart(7)}°  elev ${String(v.elevDeg).padStart(6)}°  up ${JSON.stringify(v.up)}  held ${v.held}  ${v.placed}/${v.total}${v.end ? " END" : ""}  ${v.v}`);
  await shot("1_after_seat");
  const last = rows[rows.length - 1][1];
  const seatedOk = last.held === null && last.placed === last.total;
  console.log(seatedOk ? "✅ seated: the case out of the hand, every part placed" : `⛔ NOT seated (${last.placed}/${last.total}, held ${last.held}) — the probe's teleport, not the bug`);
  if (!seatedOk) fails++;
  const ok = Number.isFinite(last.roll) && last.roll <= 1;
  console.log(ok ? `✅ after the switch the view upright (roll ${last.roll}°)` : `⛔ after the switch the view ROLLED ${last.roll}° (his "tilted view")`);
  if (!ok) fails++;
  if (errors > 0) { console.log(`⛔ ${errors} exceptions`); fails++; }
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
