"use client";

import { Slider } from "@/lib/ui";

export function SliderAlignment() {
  return (
    <div style={{ display: "grid", gap: 24, width: "100%", maxWidth: 400 }}>
      <Slider label="contain" config={{ thumb: { alignment: "contain" }, locale: "en" }} />
      <Slider label="center" config={{ thumb: { alignment: "center" }, locale: "en" }} />
    </div>
  );
}
