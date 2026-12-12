import { test } from "node:test";
import assert from "node:assert/strict";
import { bolehTawarkan } from "../../lib/panduan-pasang.ts";

test("popup pasang: seminggu sekali, berhenti setelah sudah dipasang", () => {
  const kini = Date.UTC(2026, 11, 12), hari = 86_400_000;
  assert.equal(bolehTawarkan(null, null, kini), true);
  assert.equal(bolehTawarkan(String(kini - 6 * hari), null, kini), false);
  assert.equal(bolehTawarkan(String(kini - 7 * hari), null, kini), true);
  assert.equal(bolehTawarkan(null, "1", kini), false);
});
