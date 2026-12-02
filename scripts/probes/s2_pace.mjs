// ⭐ (2026-12-02 night) `s2_walks.mjs`'s recordings (REC) side by side: per leg the gizmo's pace UNDER the finger (median, max mm a frame) and its COAST after
// the finger lifts (total, max) — the close-in coast's measure (SCENE_2_REWORK.md §4.7).   node scripts/probes/s2_pace.mjs a_rec.json [b_rec.json …]
import { readFileSync } from "node:fs";
const files = process.argv.slice(2);
const tables = files.map((f) => {
  const R = JSON.parse(readFileSync(f, "utf8")).R;
  const legs = new Map();
  for (let i = 1; i < R.length; i++) {
    const a = R[i - 1], b = R[i];
    if (a[0] !== b[0]) continue;
    const d = Math.hypot(b[14] - a[14], b[15] - a[15], b[16] - a[16]) * 1000;
    if (!(d === d)) continue;
    const L = legs.get(b[0]) ?? { under: [], coast: 0, coastMax: 0, seenMove: false, view: 0 };
    if (b[1] === 1) { L.under.push(d); L.seenMove = true; } else if (L.seenMove) { L.coast += d; L.coastMax = Math.max(L.coastMax, d); }
    legs.set(b[0], L);
  }
  return legs;
});
const names = [...new Set(tables.flatMap((t) => [...t.keys()]))].filter((n) => /^(close|far)\.(top|to|side)/.test(n));
console.log(`leg`.padEnd(20) + files.map((f) => `| ${f.split(/[\\/]/).pop().replace("_rec.json", "").padEnd(10)} under med/max   coast total/max`).join(" "));
for (const n of names) {
  let line = n.padEnd(20);
  for (const t of tables) {
    const L = t.get(n);
    if (!L) { line += "| -".padEnd(48); continue; }
    const u = [...L.under].sort((x, y) => x - y);
    const med = u.length ? u[Math.floor(u.length / 2)] : 0;
    line += `| ${med.toFixed(1).padStart(5)} / ${(u.length ? u[u.length - 1] : 0).toFixed(1).padStart(5)}      ${L.coast.toFixed(0).padStart(5)} / ${L.coastMax.toFixed(1).padStart(5)}`.padEnd(48);
  }
  console.log(line);
}
