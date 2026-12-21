import { test } from "node:test";
import assert from "node:assert/strict";
import { getStackLayer, isStacked, normalizeStatus } from "./helpers.ts";

test("isStacked: sınır aşılınca yığılır, altında liste açılır", () => {
  assert.equal(isStacked(5), false);
  assert.equal(isStacked(6), true);
  assert.equal(isStacked(3, 2), true);
});

test("getStackLayer: en yeni önde, eskiler derinleşir ve sınırdan sonra gizlenir", () => {
  assert.deepEqual(getStackLayer(7, 8), { depth: 0, hidden: false });
  assert.deepEqual(getStackLayer(5, 8), { depth: 2, hidden: false });
  assert.deepEqual(getStackLayer(4, 8), { depth: 3, hidden: false });
  assert.deepEqual(getStackLayer(0, 8), { depth: 3, hidden: true });
});

test("normalizeStatus: HTTP kodlarını duruma çevirir", () => {
  assert.equal(normalizeStatus(204), "success");
  assert.equal(normalizeStatus(404), "error");
});
