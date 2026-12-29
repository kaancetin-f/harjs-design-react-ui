"use client";

import { Slider } from "@/lib/ui";

export function SliderValue() {
  return (
    <div style={{ display: "grid", gap: 24, width: "100%", maxWidth: 400 }}>
      <Slider label="Volume" defaultValue={40} config={{ showValue: true, locale: "en" }} />
      <Slider
        label="Zoom"
        defaultValue={1.5}
        config={{
          min: 0.5,
          max: 3,
          step: 0.1,
          showValue: true,
          format: (value) => `${value.toFixed(1)}×`,
          locale: "en",
        }}
      />
    </div>
  );
}
