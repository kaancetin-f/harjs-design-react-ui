import assert from "node:assert/strict";
import { test } from "node:test";
import { ARROW_INSET, TOGGLE_TIP_GAP, getArrowOffset, getSettings } from "./helpers.ts";

const trigger = { top: 100, left: 200, width: 40, height: 20 };

test("settings: every behaviour is on by default and the arrow is off", () => {
  assert.deepEqual(getSettings(), {
    direction: "top",
    arrow: false,
    gap: TOGGLE_TIP_GAP,
    closeOnEscape: true,
    closeOnOutside: true,
    autoFocus: true,
    restoreFocus: true,
  });
});

test("settings: a partial config changes only what it names", () => {
  const settings = getSettings({ close: { outside: false }, focus: { auto: false } });
  assert.equal(settings.closeOnOutside, false);
  assert.equal(settings.closeOnEscape, true);
  assert.equal(settings.autoFocus, false);
  assert.equal(settings.restoreFocus, true);
});

test("settings: gap accepts 0 and ignores invalid values", () => {
  assert.equal(getSettings({ gap: 0 }).gap, 0);
  assert.equal(getSettings({ gap: -4 }).gap, 0);
  assert.equal(getSettings({ gap: NaN }).gap, TOGGLE_TIP_GAP);
});

test("arrow: points to the middle of the trigger", () => {
  const above = { top: 40, left: 170, width: 100, height: 50 };
  assert.equal(getArrowOffset({ triggerRect: trigger, panelRect: above, direction: "top" }), 50);
  const beside = { top: 90, left: 250, width: 100, height: 40 };
  assert.equal(getArrowOffset({ triggerRect: trigger, panelRect: beside, direction: "right" }), 20);
});

test("arrow: follows the trigger when the panel is shifted, but stays off the corners", () => {
  const shifted = { top: 40, left: 190, width: 100, height: 50 };
  assert.equal(getArrowOffset({ triggerRect: trigger, panelRect: shifted, direction: "bottom" }), 30);
  const farRight = { top: 40, left: 400, width: 100, height: 50 };
  assert.equal(getArrowOffset({ triggerRect: trigger, panelRect: farRight, direction: "top" }), ARROW_INSET);
  const farLeft = { top: 40, left: 0, width: 100, height: 50 };
  assert.equal(getArrowOffset({ triggerRect: trigger, panelRect: farLeft, direction: "top" }), 100 - ARROW_INSET);
});

test("arrow: is centred on a panel smaller than its insets", () => {
  const tiny = { top: 40, left: 0, width: 20, height: 20 };
  assert.equal(getArrowOffset({ triggerRect: trigger, panelRect: tiny, direction: "top" }), 10);
});
