"use client";

import { Slider } from "@/lib/ui";

export function SliderTooltip() {
  return (
    <div style={{ display: "grid", gap: 24, width: "100%", maxWidth: 400 }}>
      <Slider
        label="Volume"
        defaultValue={40}
        config={{ thumb: { tooltip: true }, format: (value) => `${value}%`, locale: "en" }}
      />
      <Slider multiple label="Range" defaultValue={[30, 70]} config={{ thumb: { tooltip: true }, locale: "en" }} />
    </div>
  );
}
