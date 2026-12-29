import assert from "node:assert/strict";
import { test } from "node:test";
import { getTableSelectionState } from "./selection.ts";

const rows = ["1", "2", "3", "4", "5"].map((id) => ({ id }));
const trackBy = (item: { id: string }) => item.id;

test("seçim yoksa none, bir kısmı seçiliyse some, hepsi seçiliyse all döner", () => {
  assert.equal(getTableSelectionState(rows, [], { trackBy }), "none");
  assert.equal(getTableSelectionState(rows, rows.slice(0, 3), { trackBy }), "some");
  assert.equal(getTableSelectionState(rows, rows, { trackBy }), "all");
  assert.equal(getTableSelectionState([], rows, { trackBy }), "none");
});

test("kilitli satırlar durumu etkilemez", () => {
  const isDisabled = (item: { id: string }) => item.id === "5";

  assert.equal(getTableSelectionState(rows, rows.slice(0, 4), { trackBy, isDisabled }), "all");
  assert.equal(getTableSelectionState(rows, [rows[4]], { trackBy, isDisabled }), "none");
});

test("başka sayfadaki seçimler görünen satırların durumunu değiştirmez", () => {
  assert.equal(getTableSelectionState(rows.slice(0, 2), rows.slice(2), { trackBy }), "none");
});

test("yeni nesne olarak gelen seçim trackBy ile eşleşir", () => {
  assert.equal(getTableSelectionState(rows, [{ id: "2" }], { trackBy }), "some");
});
