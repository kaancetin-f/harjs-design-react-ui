import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildTree,
  collectLeaves,
  flattenRows,
  getActiveSelection,
  getEnabledKeys,
  getSelectionSummary,
  getSideNodes,
  resolveSide,
  searchTree,
  toggleKeys,
  toItems,
  transferKeys,
} from "./helpers.ts";
import { getDefaultSearchText, normalizeText } from "../../../libs/infrastructure/shared/SEARCH.ts";
import type { TransferListKey, TransferListNode } from "./helpers.ts";

type Unit = { id: string; title: string; locked?: boolean; subitems?: Unit[] };

const data: Unit[] = [
  {
    id: "ankara",
    title: "Ankara",
    subitems: [
      { id: "cankaya", title: "Çankaya" },
      { id: "kecioren", title: "Keçiören" },
      { id: "mamak", title: "Mamak" },
    ],
  },
  {
    id: "istanbul",
    title: "İstanbul",
    subitems: [
      {
        id: "anadolu",
        title: "Anadolu",
        subitems: [
          { id: "kadikoy", title: "Kadıköy" },
          { id: "uskudar", title: "Üsküdar" },
        ],
      },
      { id: "besiktas", title: "Beşiktaş", locked: true },
    ],
  },
  { id: "merkez", title: "Merkez" },
];

const tree = buildTree(data, (item) => item.id, (item) => Boolean(item.locked));
const keysOf = (nodes: TransferListNode<Unit>[]) => nodes.map((node) => node.key);
const leafKeysOf = (nodes: TransferListNode<Unit>[]) => keysOf(collectLeaves(nodes));
const set = (...keys: TransferListKey[]) => new Set<TransferListKey>(keys);
const searchFor = (text: string) => searchTree(tree, (node) => normalizeText(node.item.title, "tr").includes(normalizeText(text.trim(), "tr")));

test("tree: only items without subitems are leaves", () => {
  assert.deepEqual(leafKeysOf(tree), ["cankaya", "kecioren", "mamak", "kadikoy", "uskudar", "besiktas", "merkez"]);
  assert.equal(tree[0].group, true);
  assert.equal(tree[2].group, false);
});

test("tree: a disabled group disables its subitems", () => {
  const locked = buildTree(data, (item) => item.id, (item) => item.id === "istanbul");
  assert.deepEqual(getEnabledKeys(locked), ["cankaya", "kecioren", "mamak", "merkez"]);
});

test("tree: a leaf knows its parent groups", () => {
  const kadikoy = collectLeaves(tree).find((leaf) => leaf.key === "kadikoy");
  assert.deepEqual(kadikoy?.parents.map((parent) => parent.id), ["istanbul", "anadolu"]);
});

test("sides: transferred leaves leave the source and empty groups disappear", () => {
  const value = set("cankaya", "kecioren", "mamak", "kadikoy");
  const source = getSideNodes(tree, value, "source", "tree");

  assert.deepEqual(keysOf(source), ["istanbul", "merkez"]);
  assert.deepEqual(leafKeysOf(source), ["uskudar", "besiktas", "merkez"]);
});

test("sides: a group without any subitem is not listed", () => {
  const empty = buildTree<Unit>([{ id: "bos", title: "Boş", subitems: [] }], (item) => item.id);
  assert.deepEqual(getSideNodes(empty, set(), "source", "tree"), []);
});

test("mode tree: target keeps the group hierarchy", () => {
  const target = getSideNodes(tree, set("kadikoy", "merkez"), "target", "tree");

  assert.deepEqual(keysOf(target), ["istanbul", "merkez"]);
  assert.deepEqual(keysOf(target[0].children), ["anadolu"]);
  assert.deepEqual(keysOf(target[0].children[0].children), ["kadikoy"]);
});

test("mode flat: target is a flat list of leaves, source keeps its groups", () => {
  const value = set("kadikoy", "cankaya", "merkez");

  assert.deepEqual(keysOf(getSideNodes(tree, value, "target", "flat")), ["cankaya", "kadikoy", "merkez"]);
  assert.deepEqual(keysOf(getSideNodes(tree, value, "source", "flat")), ["ankara", "istanbul"]);
});

test("search: matches subitems and opens their groups", () => {
  const result = searchFor("KADIKÖY");

  assert.deepEqual(leafKeysOf(result.nodes), ["kadikoy"]);
  assert.deepEqual([...result.opened].sort(), ["anadolu", "istanbul"]);
});

test("search: a matching group keeps all subitems and stays closed", () => {
  const result = searchFor("istanbul");

  assert.deepEqual(leafKeysOf(result.nodes), ["kadikoy", "uskudar", "besiktas"]);
  assert.equal(result.opened.size, 0);
});

test("search: blank text returns everything, unknown text returns nothing", () => {
  assert.deepEqual(searchFor("   ").nodes, tree);
  assert.deepEqual(searchFor("yok").nodes, []);
});

test("search: Turkish i variants match in every locale", () => {
  for (const locale of ["tr", "en"]) {
    assert.equal(normalizeText("İSTANBUL", locale), "istanbul");
    assert.equal(normalizeText("ISPARTA", locale), "isparta");
    assert.equal(normalizeText("ısparta", locale), "isparta");
  }
});

test("search: default text skips the key and subitems", () => {
  assert.equal(getDefaultSearchText(data[0], "ankara"), "Ankara");
});

test("rows: only expanded groups show their subitems", () => {
  assert.deepEqual(flattenRows(tree, () => false).map((row) => row.node.key), ["ankara", "istanbul", "merkez"]);

  const rows = flattenRows(tree, (key) => key === "istanbul" || key === "anadolu");
  assert.deepEqual(
    rows.map((row) => [row.node.key, row.level, row.index, row.siblings, row.parentKey]),
    [
      ["ankara", 0, 0, 3, undefined],
      ["istanbul", 0, 1, 3, undefined],
      ["anadolu", 1, 0, 2, "istanbul"],
      ["kadikoy", 2, 0, 2, "anadolu"],
      ["uskudar", 2, 1, 2, "anadolu"],
      ["besiktas", 1, 1, 2, "istanbul"],
      ["merkez", 0, 2, 3, undefined],
    ],
  );
});

test("selection: summary reports none, some and all", () => {
  const ankara = [tree[0]];

  assert.deepEqual(getSelectionSummary(ankara, set()), { selected: 0, total: 3, enabled: 3, state: "none" });
  assert.deepEqual(getSelectionSummary(ankara, set("mamak")), { selected: 1, total: 3, enabled: 3, state: "some" });
  assert.equal(getSelectionSummary(ankara, set("cankaya", "kecioren", "mamak")).state, "all");
});

test("selection: disabled leaves count in the total but do not block the all state", () => {
  assert.deepEqual(getSelectionSummary([tree[1]], set("kadikoy", "uskudar", "besiktas")), {
    selected: 2,
    total: 3,
    enabled: 2,
    state: "all",
  });
});

test("selection: an empty list is never fully selected", () => {
  assert.equal(getSelectionSummary([], set("mamak")).state, "none");
});

test("selection: toggling a group completes a partial selection, then clears it", () => {
  const keys = getEnabledKeys([tree[0]]);
  const completed = toggleKeys(set("mamak", "merkez"), keys);

  assert.deepEqual([...completed].sort(), ["cankaya", "kecioren", "mamak", "merkez"]);
  assert.deepEqual([...toggleKeys(completed, keys)], ["merkez"]);
});

test("selection: keys that left the panel or are disabled are dropped", () => {
  const source = getSideNodes(tree, set("mamak"), "source", "tree");
  assert.deepEqual(getActiveSelection(source, set("mamak", "besiktas", "merkez")), ["merkez"]);
});

test("transfer: moves only the given keys and keeps unknown ones", () => {
  assert.deepEqual(transferKeys(["uzak"], ["mamak", "mamak"], "right"), ["uzak", "mamak"]);
  assert.deepEqual(transferKeys(["uzak", "mamak", "merkez"], ["mamak"], "left"), ["uzak", "merkez"]);
});

test("transfer: moving everything skips disabled leaves", () => {
  const all = transferKeys([], getEnabledKeys(getSideNodes(tree, set(), "source", "tree")), "right");

  assert.deepEqual(all, ["cankaya", "kecioren", "mamak", "kadikoy", "uskudar", "merkez"]);
  assert.deepEqual(leafKeysOf(getSideNodes(tree, new Set(all), "source", "tree")), ["besiktas"]);

  const back = getEnabledKeys(getSideNodes(tree, new Set(all), "target", "flat"));
  assert.deepEqual(transferKeys(all, back, "left"), []);
});

test("items: follow the transfer mode and do not mutate the data", () => {
  const value = set("mamak", "merkez");
  const snapshot = structuredClone(data);

  assert.deepEqual(toItems(getSideNodes(tree, value, "target", "flat")), [data[0].subitems?.[2], data[2]]);
  assert.deepEqual(toItems(getSideNodes(tree, value, "target", "tree")), [
    { id: "ankara", title: "Ankara", subitems: [{ id: "mamak", title: "Mamak" }] },
    data[2],
  ]);
  assert.deepEqual(data, snapshot);
});

test("options: a side option defaults to true", () => {
  assert.equal(resolveSide(undefined, "source"), true);
  assert.equal(resolveSide(false, "target"), false);
  assert.equal(resolveSide({ target: false }, "source"), true);
  assert.equal(resolveSide({ target: false }, "target"), false);
});
