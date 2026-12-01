# `QUEUE.md`'s 2026-09-17 AUDIT block, moved 2026-12-01 (unrewritten)

> Moved to pay for `GM14`'s row: `QUEUE.md` stood at 39,965 of its 40,000 bytes (`tests/doc_budget.test.ts`; an addition pays for
> itself). The block was spent: the parts' translation, rotation and alignment it audited were deleted 2026-11-02 (`1.0.89-`,
> [`../../10_INPUT_TOUCH/INDEX.md`](../../10_INPUT_TOUCH/INDEX.md)). The record: [`AUDIT_2026-09-17.md`](../queue_notes/AUDIT_2026-09-17.md),
> [`AUDIT_2026-09-27.md`](../queue_notes/AUDIT_2026-09-27.md). Only the links were changed, for this folder (their targets, and the labels
> that spelled a path, now the file's name — `tests/doc_links.test.ts`).

### ⛔⛔⛔ THE 2026-09-17 AUDIT — the first defects found by READING, and a device look is owed

⭐⭐ The whole record, with what is **not** fixed and why: [`AUDIT_2026-09-17.md`](../queue_notes/AUDIT_2026-09-17.md); the hygiene audit that followed: [`AUDIT_2026-09-27.md`](../queue_notes/AUDIT_2026-09-27.md).
⛔⛔ **THE ONE TO KNOW: the game booted in `TRANSLATE` while every document said `ROTATE`** — and `git log -S` finds no commit that ever returned `ROTATE`. Nothing regressed; the owner's decision never reached the code, and the vector asserted the value the function RETURNED rather than the decision made. ⭐ `METHOD`: *a vector written from the code it tests cannot contradict that code.* ✅ Owner re-confirmed and fixed.
✅ **Its finding 3 is now CLOSED by `D49`** — the `4L` centre radius *"cannot be right for the base plate"*, and the fix was the face-distance rule the owner had already named.
⚠ Also live on the glass: §1.1 **destroyed up to 7 mm** of travel on the one sample that confirmed rest; the re-tap undo worked only on the most recent alignment in the scene; a roll during a snap was discarded; the frozen plate wobbled; a bad URL tunable threw on **every press** with a silent HUD.
⭐⭐ **`frozen` AND THE TREE — the owner's call: PARENT YES, CHILD NEVER.** `attach`/`reroot` were uncovered, so attaching the plate under a part and moving that part put the plate at `[5, −1, 0]` with nothing ever writing its placement.
⛔⛔ **TEN VECTORS COULD NOT FAIL**, including the cascade's composition ORDER, `towardGravity`'s sign, `bestTwist` (both a sign flip and `return IDENTITY` survived) and `worldPose`'s tangent (caught by nothing). ⭐ One shape: *a fixture chosen because it is easy to reason about is usually chosen from the set where the quantity under test is ZERO.*
⛔ **NOT fixed, deliberately**: "millimetres" are CSS-reference mm, not physical (rule 3 is not what is computed — needs an owner calibration); the roll's sign flips at full rate across square (feel, a hand decides); the `4L` capture radius is centre-to-centre and wrong for a `6L×9L` plate — at boot the plate is **312.4 mm** from two parts against a 320 mm radius, so `scene.ts`'s *"at 5L nothing is in range"* was false.
⛔⛔ **A DEVICE LOOK IS OWED.** Rule 5 is not suspended because the findings came from a read: the boot mode, the twist and roll channels, the deadband's emission and the render order all changed.
