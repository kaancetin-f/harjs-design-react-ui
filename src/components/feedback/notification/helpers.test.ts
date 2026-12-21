import { test } from "node:test";
import assert from "node:assert/strict";
import { getStackLayer, isStacked, normalizeStatus } from "./helpers.ts";

test("isStacked: sınır aşılınca yığılır, altında liste açılır", () => {
  assert.equal(isStacked(5), false);
  assert.equal(isStacked(6), true);
  assert.equal(isStacked(3, 2), true);
});

test("getStackLayer: bildirimler sırayla bir adım kayar, en yenisi öndedir", () => {
  assert.deepEqual(getStackLayer(0, 8), { step: 0, front: false });
  assert.deepEqual(getStackLayer(3, 8), { step: 3, front: false });
  assert.deepEqual(getStackLayer(7, 8), { step: 7, front: true });
});

test("normalizeStatus: HTTP kodlarını duruma çevirir", () => {
  assert.equal(normalizeStatus(204), "success");
  assert.equal(normalizeStatus(404), "error");
});
