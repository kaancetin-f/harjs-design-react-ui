"use client";

import { Slider } from "@/lib/ui";

export function SliderMinSteps() {
  return (
    <div style={{ width: "100%", maxWidth: 400 }}>
      <Slider
        multiple
        label="Age"
        defaultValue={[40, 60]}
        config={{ showValue: true, thumb: { minSteps: 10 }, locale: "en" }}
      />
    </div>
  );
}
