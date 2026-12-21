import assert from "node:assert/strict";
import { test } from "node:test";
import { CountActiveSearches, MatchesGlobalSearch, NextSortDirection } from "./search.ts";

test("global search matches any primitive cell value", () => {
  assert.equal(MatchesGlobalSearch(["Northstar", "Maya Chen", 12], "maya"), true);
  assert.equal(MatchesGlobalSearch(["Northstar", "Maya Chen", 12], "12"), true);
  assert.equal(MatchesGlobalSearch(["Northstar", { a: "maya" }], "maya"), false);
  assert.equal(MatchesGlobalSearch(["Northstar"], "   "), true);
  assert.equal(MatchesGlobalSearch(["İSTANBUL"], "istanbul", "tr"), true);
});

test("sort cycles asc, desc, off", () => {
  assert.equal(NextSortDirection(undefined), "asc");
  assert.equal(NextSortDirection("asc"), "desc");
  assert.equal(NextSortDirection("desc"), null);
  assert.equal(NextSortDirection(null), "asc");
});

test("active search count ignores empty values", () => {
  assert.equal(CountActiveSearches(null), 0);
  assert.equal(
    CountActiveSearches({
      name: { value: "a" },
      owner: { value: "" },
      due: { value: { start: "2026-01-01", end: "" } },
      flag: [{ value: true }],
      empty: [],
    }),
    3,
  );
});
