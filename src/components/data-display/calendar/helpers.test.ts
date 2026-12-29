import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CELL_HEIGHT,
  computeEventLayout,
  endOfDay,
  eventsInRange,
  formatCalendarTitle,
  getMonthGrid,
  getTimeOffset,
  getTooltipTransform,
  getWeekDays,
  isSameDay,
  isSameMonth,
  shiftDate,
  startOfDay,
} from "./helpers.ts";

const at = (day: number, hour = 0, minute = 0) => new Date(2026, 0, day, hour, minute);

test("isSameDay ve isSameMonth saati yok sayar", () => {
  assert.equal(isSameDay(at(5, 1), at(5, 23)), true);
  assert.equal(isSameDay(at(5), at(6)), false);
  assert.equal(isSameMonth(at(1), at(31)), true);
  assert.equal(isSameMonth(new Date(2025, 0, 1), at(1)), false);
});

test("getWeekDays haftanın ilk gününe göre yedi gün döner", () => {
  // 7 Ocak 2026 çarşamba
  assert.deepEqual(getWeekDays(at(7)).map((day) => day.getDate()), [5, 6, 7, 8, 9, 10, 11]);
  assert.deepEqual(getWeekDays(at(7), 0).map((day) => day.getDate()), [4, 5, 6, 7, 8, 9, 10]);
});

test("getMonthGrid altı haftayı önceki ayın günleriyle doldurur", () => {
  const grid = getMonthGrid(at(15));

  assert.equal(grid.length, 42);
  assert.equal(isSameDay(grid[0], new Date(2025, 11, 29)), true);
});

test("shiftDate ay sonunu taşırmaz", () => {
  assert.equal(isSameDay(shiftDate(at(31), "Month", 1), new Date(2026, 1, 28)), true);
  assert.equal(isSameDay(shiftDate(at(1), "Day", -1), new Date(2025, 11, 31)), true);
  assert.equal(isSameDay(shiftDate(at(1), "Week", 1), at(8)), true);
  assert.equal(shiftDate(at(1), "Year", 1).getFullYear(), 2027);
});

test("formatCalendarTitle görünüme göre başlık üretir", () => {
  assert.equal(formatCalendarTitle(at(7), "Month", "tr"), "Ocak 2026");
  assert.equal(formatCalendarTitle(at(7), "Week", "tr"), "5 – 11 Ocak 2026");
  assert.equal(formatCalendarTitle(at(7), "Year", "tr"), "2026");
});

test("getTimeOffset saati piksele çevirir", () => {
  assert.equal(getTimeOffset(at(1, 1, 30)), CELL_HEIGHT * 1.5);
});

test("getTooltipTransform ipucunu ekranın boş tarafına açar", () => {
  assert.equal(getTooltipTransform(10, 10, 100, 100), "translate(10%, 10%)");
  assert.equal(getTooltipTransform(90, 90, 100, 100), "translate(-110%, -110%)");
});

test("eventsInRange aralıktaki etkinlikleri başlangıca göre sıralar", () => {
  const data = [
    { id: 1, start: at(5, 14), end: at(5, 15) },
    { id: 2, start: at(5, 9), end: at(5, 10) },
    { id: 3, start: at(6, 9), end: at(6, 10) },
  ];
  const result = eventsInRange(data, startOfDay(at(5)).getTime(), endOfDay(at(5)).getTime());

  assert.deepEqual(result.map((item) => item.originalIndex), [1, 0]);
});

test("computeEventLayout çakışan etkinlikleri yan yana koyar", () => {
  const items = [
    { event: { start: at(5, 9), end: at(5, 11) }, originalIndex: 0 },
    { event: { start: at(5, 10), end: at(5, 12) }, originalIndex: 1 },
    { event: { start: at(5, 13), end: at(5, 14) }, originalIndex: 2 },
  ];
  const layouts = computeEventLayout(items, startOfDay(at(5)).getTime(), endOfDay(at(5)).getTime()).map(
    ({ layout }) => layout,
  );

  assert.deepEqual(layouts.map(({ column, totalColumns }) => [column, totalColumns]), [[0, 2], [1, 2], [0, 1]]);
  assert.equal(layouts[0].top, 9 * CELL_HEIGHT);
  assert.equal(layouts[0].height, 2 * CELL_HEIGHT);
});
