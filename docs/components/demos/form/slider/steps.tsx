"use client";

import { Slider } from "@/lib/ui";

export function SliderSteps() {
  return (
    <div style={{ display: "grid", gap: 24, width: "100%", maxWidth: 400 }}>
      <Slider label="Step 10" defaultValue={50} config={{ step: 10, showValue: true, locale: "en" }} />
      <Slider
        label="Step 0.01"
        defaultValue={0.25}
        config={{ max: 1, step: 0.01, largeStep: 0.1, showValue: true, locale: "en" }}
      />
    </div>
  );
}
