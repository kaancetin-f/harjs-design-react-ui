import assert from "node:assert/strict";
import { test } from "node:test";
import { getPopupConfirmConfig } from "./helpers.ts";
import type { PopupConfirmKind } from "./helpers.ts";

test("silme ve hata yıkıcı işlem sayılır", () => {
  assert.equal(getPopupConfirmConfig("delete").destructive, true);
  assert.equal(getPopupConfirmConfig("error").destructive, true);
  assert.equal(getPopupConfirmConfig("save").destructive, false);
});

test("her durum kendi rengini alır", () => {
  assert.equal(getPopupConfirmConfig("success").color, "green");
  assert.equal(getPopupConfirmConfig("warning").color, "orange");
  assert.equal(getPopupConfirmConfig("information").color, "blue");
});

test("bilinmeyen durum nötr görünüme düşer", () => {
  const config = getPopupConfirmConfig("bilinmeyen" as PopupConfirmKind);

  assert.equal(config.kind, "information");
  assert.equal(config.color, "gray");
});
