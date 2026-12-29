"use client";

import { Slider } from "@/lib/ui";

export function SliderRange() {
  return (
    <div style={{ width: "100%", maxWidth: 400 }}>
      <Slider
        multiple
        label="Price"
        defaultValue={[200, 600]}
        config={{ max: 1000, step: 10, showValue: true, format: (value) => `$${value}`, locale: "en" }}
      />
    </div>
  );
}
