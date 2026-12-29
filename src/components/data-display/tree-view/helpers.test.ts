import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildTree,
  collectLeaves,
  findByPrefix,
  flattenNodes,
  flattenRows,
  getCheckedLeaves,
  getExpandableKeys,
  getRangeKeys,
  searchTree,
  summarizeTree,
  toggleChecked,
  toggleKeys,
} from "./helpers.ts";
import type { TreeViewKey } from "./helpers.ts";

type File = { id: string; name: string; locked?: boolean; remote?: boolean; subitems?: File[] };

const data: File[] = [
  {
    id: "src",
    name: "src",
    subitems: [
      { id: "app", name: "app.tsx" },
      {
        id: "lib",
        name: "lib",
        subitems: [
          { id: "date", name: "date.ts" },
          { id: "secret", name: "secret.ts", locked: true },
        ],
      },
    ],
  },
  { id: "vendor", name: "vendor", locked: true, subitems: [{ id: "zag", name: "zag" }] },
  { id: "remote", name: "remote", remote: true },
  { id: "empty", name: "empty", subitems: [] },
  { id: "readme", name: "README.md" },
];

const build = (loaded?: ReadonlyMap<TreeViewKey, File[]>) =>
  buildTree(data, {
    getKey: (item) => item.id,
    isDisabled: (item) => Boolean(item.locked),
    isLazy: (item) => Boolean(item.remote),
    loaded,
  });

const keys = (nodes: { key: TreeViewKey }[]) => nodes.map((node) => node.key);
const remoteFiles = new Map([["remote", [{ id: "r1", name: "r1" }, { id: "r2", name: "r2", locked: true }]]]);

test("buildTree: groups, lazy groups and inherited disabled state", () => {
  const nodes = new Map(flattenNodes(build()).map((node) => [node.key, node]));

  assert.equal(nodes.get("src")?.group, true);
  assert.equal(nodes.get("empty")?.group, true);
  assert.equal(nodes.get("readme")?.group, false);
  assert.deepEqual([nodes.get("remote")?.group, nodes.get("remote")?.lazy], [true, true]);
  assert.equal(nodes.get("zag")?.disabled, true);
  assert.deepEqual(nodes.get("date")?.parents.map((item) => item.id), ["src", "lib"]);
});

test("buildTree: loaded subitems replace the lazy state", () => {
  const remote = build(remoteFiles).find((node) => node.key === "remote");

  assert.equal(remote?.lazy, false);
  assert.deepEqual(keys(remote?.children ?? []), ["r1", "r2"]);
});

test("collectLeaves: empty and unloaded groups count as leaves", () => {
  assert.deepEqual(keys(collectLeaves(build())), ["app", "date", "secret", "zag", "remote", "empty", "readme"]);
});

test("getExpandableKeys: skips groups that would start a request", () => {
  assert.deepEqual(getExpandableKeys(build()), ["src", "lib", "vendor", "empty"]);
});

test("searchTree: keeps parents of a match and every child of a matching group", () => {
  const byName = (name: string) => searchTree(build(), (node) => node.item.name.includes(name));

  const leaf = byName("date");
  assert.deepEqual(keys(flattenNodes(leaf.nodes)), ["src", "lib", "date"]);
  assert.deepEqual([...leaf.opened].sort(), ["lib", "src"]);

  const group = byName("lib");
  assert.deepEqual(keys(flattenNodes(group.nodes)), ["src", "lib", "date", "secret"]);
  assert.deepEqual([...group.opened], ["src"]);

  assert.deepEqual(byName("nothing").nodes, []);
});

test("flattenRows: only open groups reveal their rows", () => {
  const rows = flattenRows(build(), (key) => key === "src");

  assert.deepEqual(keys(rows.map((row) => row.node)), ["src", "app", "lib", "vendor", "remote", "empty", "readme"]);
  assert.equal(rows[1].parentKey, "src");
  assert.equal(flattenRows(build(), () => true).find((row) => row.node.key === "readme")?.expanded, false);
});

test("getCheckedLeaves: a group key checks its enabled leaves only", () => {
  assert.deepEqual([...getCheckedLeaves(build(), new Set(["src"]))], ["app", "date"]);
  assert.deepEqual([...getCheckedLeaves(build(), new Set(["secret"]))], ["secret"]);
});

test("getCheckedLeaves: a lazy group checked before loading checks what arrives", () => {
  assert.deepEqual([...getCheckedLeaves(build(), new Set(["remote"]))], ["remote"]);
  assert.deepEqual([...getCheckedLeaves(build(remoteFiles), new Set(["remote"]))], ["r1"]);
});

test("summarizeTree: disabled leaves are counted but do not block the full state", () => {
  const summary = (...checked: string[]) => summarizeTree(build(), new Set(checked));

  assert.deepEqual(summary().get("src"), { selected: 0, total: 3, state: "none" });
  assert.deepEqual(summary("app").get("src"), { selected: 1, total: 3, state: "some" });
  assert.deepEqual(summary("app", "date").get("src"), { selected: 2, total: 3, state: "all" });
  assert.equal(summary("secret").get("lib")?.state, "some");
  assert.equal(summary("zag").get("vendor")?.state, "all");
  assert.equal(summary().get("vendor")?.state, "none");
});

test("toggleKeys: completes a partial selection, then clears it", () => {
  assert.deepEqual(toggleKeys(["a"], ["a", "b"]), ["a", "b"]);
  assert.deepEqual(toggleKeys(["a", "b", "c"], ["a", "b"]), ["c"]);
  assert.deepEqual(toggleKeys(["a"], []), ["a"]);
});

test("toggleChecked: emits leaves, keeps disabled and unknown keys", () => {
  const tree = build();
  const [src] = tree;

  assert.deepEqual(toggleChecked(tree, new Set(["not-loaded"]), src), ["not-loaded", "app", "date"]);
  assert.deepEqual(toggleChecked(tree, new Set(["app", "date", "secret"]), src), ["secret"]);
  assert.deepEqual(toggleChecked(tree, new Set(["src"]), src.children[0]), ["date"]);
});

test("getRangeKeys: works in both directions and skips disabled rows", () => {
  const rows = flattenRows(build(), (key) => key === "src");

  assert.deepEqual(getRangeKeys(rows, "app", "remote"), ["app", "lib", "remote"]);
  assert.deepEqual(getRangeKeys(rows, "remote", "app"), ["app", "lib", "remote"]);
  assert.deepEqual(getRangeKeys(rows, "gone", "app"), ["app"]);
  assert.deepEqual(getRangeKeys(rows, "app", "gone"), []);
});

test("findByPrefix: cycles through matches and wraps around", () => {
  const texts = ["src", "scripts", "readme", "spec"];

  assert.equal(findByPrefix(texts, 0, "s"), 1);
  assert.equal(findByPrefix(texts, 3, "s"), 0);
  assert.equal(findByPrefix(texts, 1, "sc"), 1);
  assert.equal(findByPrefix(texts, 0, "x"), -1);
  assert.equal(findByPrefix([], -1, "s"), -1);
});
