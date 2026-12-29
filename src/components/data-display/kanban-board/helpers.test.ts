import assert from "node:assert/strict";
import { test } from "node:test";
import {
  collectFilterMeta,
  darkenColor,
  findMovedItem,
  mergeSelectFilters,
  normalizeHex,
  parseDragItem,
  titleAccentStyle,
} from "./helpers.ts";

const id = (item: string) => item;
const transferOf = (data: Record<string, string>) =>
  ({ getData: (key: string) => data[key] ?? "" }) as unknown as DataTransfer;

test("parseDragItem bozuk veride öğeyi null döner", () => {
  assert.deepEqual(parseDragItem(transferOf({ fromColumn: "a", item: '{"id":1}' })), {
    item: { id: 1 },
    fromColumn: "a",
  });
  assert.deepEqual(parseDragItem(transferOf({ fromColumn: "a", item: "{" })), { item: null, fromColumn: "a" });
  assert.deepEqual(parseDragItem(transferOf({})), { item: null, fromColumn: "" });
});

test("findMovedItem taşınan öğeyi ve yeni sırasını bulur", () => {
  assert.deepEqual(findMovedItem(["a", "b", "c"], ["b", "c", "a"], id), { item: "a", index: 2 });
  assert.equal(findMovedItem(["a", "b"], ["a", "b"], id), null);
  assert.equal(findMovedItem(["a"], [], id), null);
});

test("collectFilterMeta seçim ve tarih filtrelerini ayırır", () => {
  const columns = [{ items: [{ owner: "Ayşe" }, { owner: "Ali" }, { owner: "Ayşe" }] }];
  const meta = collectFilterMeta(columns, (item) => [
    { key: "owner", name: "Sorumlu", value: item.owner, type: "select" },
    { key: "owner", name: "Tarih", value: "", type: "date" },
  ]);

  assert.deepEqual(meta.selectFilters, { Sorumlu: ["Ayşe", "Ali"] });
  assert.deepEqual(meta.dateNames, ["Tarih"]);
  assert.equal(meta.keyMap.Sorumlu, "owner");
});

test("mergeSelectFilters yeni değer yoksa aynı nesneyi döner", () => {
  const previous = { Sorumlu: ["Ayşe"] };

  assert.equal(mergeSelectFilters(previous, { Sorumlu: ["Ayşe"] }), previous);
  assert.deepEqual(mergeSelectFilters(previous, { Sorumlu: ["Ali"] }), { Sorumlu: ["Ayşe", "Ali"] });
});

test("renk yardımcıları kısa hex'i açar ve koyulaştırır", () => {
  assert.equal(normalizeHex("#abc"), "#aabbcc");
  assert.equal(normalizeHex("red"), undefined);
  assert.equal(darkenColor("#ffffff", 100), "#000000");
  assert.equal(titleAccentStyle("red"), undefined);
});
