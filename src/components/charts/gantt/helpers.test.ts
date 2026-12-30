import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildResourceRows,
  buildTaskTreeRows,
  collectCollapsedIds,
  createTimelineGeometry,
  layoutTaskBars,
  resolveDraggedRange,
  resolveDropResourceId,
  resolveGanttLanguage,
  toLocaleTag,
} from "./helpers.ts";

const task = (id: string, rest = {}) => ({
  id,
  name: id,
  start: "2026-01-02T08:00:00.000Z",
  end: "2026-01-03T08:00:00.000Z",
  ...rest,
});

test("toLocaleTag maps short language codes", () => {
  assert.equal(toLocaleTag(), "tr-TR");
  assert.equal(toLocaleTag("tr"), "tr-TR");
  assert.equal(toLocaleTag("TR"), "tr-TR");
  assert.equal(toLocaleTag("tr-TR"), "tr-TR");
  assert.equal(toLocaleTag("tr_TR"), "tr-TR");
  assert.equal(toLocaleTag("en"), "en-US");
  assert.equal(toLocaleTag("en-GB"), "en-GB");
});

test("resolveGanttLanguage keeps Turkish tags on the tr dictionary", () => {
  assert.equal(resolveGanttLanguage(), "tr");
  assert.equal(resolveGanttLanguage("tr"), "tr");
  assert.equal(resolveGanttLanguage("tr-TR"), "tr");
  assert.equal(resolveGanttLanguage("TR"), "tr");
  assert.equal(resolveGanttLanguage("en"), "en");
  assert.equal(resolveGanttLanguage("en-US"), "en");
});

test("collapsed: true is only the starting state", () => {
  const items = [{ id: 1, collapsed: true }, { id: 2 }];
  assert.deepEqual([...collectCollapsedIds(items, new Set(), new Set())], ["1"]);
  assert.deepEqual([...collectCollapsedIds(items, new Set(["1", "2"]), new Set())], ["2"]);
  assert.deepEqual([...collectCollapsedIds(items, new Set(), new Set(["1"]))], []);

  const tasks = [task("p", { collapsed: true }), task("c", { parentId: "p" })];
  assert.equal(buildTaskTreeRows(tasks, new Set(["p"])).length, 1);
  assert.equal(buildTaskTreeRows(tasks, new Set()).length, 2);
});

test("tasks inside a collapsed group get no bar", () => {
  const tasks = [task("1", { resourceId: "A" }), task("2", { resourceId: "B" })];
  const rows = buildResourceRows([{ id: "A", name: "A" }, { id: "B", name: "B" }], tasks, new Set(["A"]));
  const bars = layoutTaskBars({
    tasks,
    rowIndexByTaskId: new Map(rows.flatMap((row, index) => (row.task ? [[String(row.task.id), index] as const] : []))),
    geometry: createTimelineGeometry({
      timelineStart: new Date("2026-01-01T00:00:00.000Z"),
      timelineEnd: new Date("2026-01-10T00:00:00.000Z"),
      zoom: "day",
    }),
    rowHeight: 40,
  });
  assert.deepEqual(bars.map((bar) => [bar.id, bar.rowIndex]), [["2", 2]]);
});

test("dropping a task resolves the resource of the target row", () => {
  const resource = { id: "B", name: "B" };
  const resourceRow = { id: "resource:B", kind: "resource" as const, depth: 0, resource, label: "B" };
  const taskRow = { id: "2", kind: "task" as const, depth: 1, task: task("2", { machineId: "B" }), label: "2" };

  assert.equal(resolveDropResourceId(task("1", { resourceId: "A" }), resourceRow), "B");
  assert.equal(resolveDropResourceId(task("1", { resourceId: "A" }), taskRow), "B");
  assert.equal(resolveDropResourceId(task("1", { resourceId: "A" }), undefined), "A");
  assert.equal(resolveDropResourceId(task("1", { machineId: "B" }), resourceRow), undefined);
});

test("moving a task keeps its duration across days off", () => {
  const HOUR = 3_600_000;
  // 1 Ocak 2026 perşembe
  const base = { start: new Date(2026, 0, 1, 11), end: new Date(2026, 0, 2, 11), snap: "15min" as const, minDurationMs: 15 * 60_000 };

  const starts = [1, 2, 3, 4].map((days) => {
    const range = resolveDraggedRange({ ...base, mode: "move", deltaMs: days * 24 * HOUR });
    assert.equal(range.end.getTime() - range.start.getTime(), 24 * HOUR);
    return range.start.getDate();
  });
  assert.deepEqual(starts, [2, 5, 5, 5]);

  const milestone = resolveDraggedRange({ ...base, end: base.start, mode: "move", deltaMs: 24 * HOUR });
  assert.equal(milestone.end.getTime(), milestone.start.getTime());
});

test("resizing changes only the dragged edge", () => {
  const HOUR = 3_600_000;
  const base = { start: new Date(2026, 0, 3, 11), end: new Date(2026, 0, 6, 11), snap: "15min" as const, minDurationMs: HOUR };

  const grown = resolveDraggedRange({ ...base, mode: "resize-end", deltaMs: 24 * HOUR });
  assert.equal(grown.start.getTime(), base.start.getTime());
  assert.equal(grown.end.getTime(), new Date(2026, 0, 7, 11).getTime());

  const shrunk = resolveDraggedRange({ ...base, mode: "resize-start", deltaMs: 30 * 24 * HOUR });
  assert.equal(shrunk.end.getTime(), base.end.getTime());
  assert.equal(shrunk.start.getTime(), base.end.getTime() - HOUR);
});
