"use client";

import { Slider } from "@/lib/ui";

const LEVELS = ["Low", "Medium", "High"];

export function SliderMarkLabels() {
  return (
    <div style={{ width: "100%", maxWidth: 400 }}>
      <Slider
        label="Quality"
        defaultValue={1}
        config={{
          max: LEVELS.length - 1,
          marks: LEVELS.map((level, value) => ({ value, label: level })),
          format: (value) => LEVELS[value],
          showValue: true,
          locale: "en",
        }}
      />
    </div>
  );
}
