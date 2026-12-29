import assert from "node:assert/strict";
import { test } from "node:test";
import type { NavigationMenuProps } from "../../../libs/infrastructure/types";
import { findMenuPath, isUsableSelectedKey, menuKey } from "./helpers.ts";

const items = [
  { key: "home", type: "item" },
  { key: "settings", type: "group", submenu: [{ key: 7, type: "group", submenu: [{ key: "users", type: "item" }] }] },
] as NavigationMenuProps[];

test("menuKey sayısal anahtarı metne çevirir", () => {
  assert.equal(menuKey(7), "7");
});

test("findMenuPath üst grupların anahtarlarını döner", () => {
  assert.deepEqual(findMenuPath("home", items), []);
  assert.deepEqual(findMenuPath("users", items), ["settings", "7"]);
  assert.equal(findMenuPath("yok", items), null);
});

test("isUsableSelectedKey boş ve sıfırlanmış seçimi eler", () => {
  assert.equal(isUsableSelectedKey("home"), true);
  assert.equal(isUsableSelectedKey("null"), false);
  assert.equal(isUsableSelectedKey(""), false);
  assert.equal(isUsableSelectedKey(null), false);
});
