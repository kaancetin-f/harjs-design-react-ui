"use client";

import { Slider } from "@/lib/ui";

export function SliderVertical() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 48 }}>
      <Slider orientation="vertical" aria-label="Volume" defaultValue={40} config={{ locale: "en" }} />
      <Slider
        orientation="vertical"
        multiple
        label="Range"
        defaultValue={[20, 70]}
        config={{ showValue: true, locale: "en" }}
      />
      <Slider
        orientation="vertical"
        aria-label="Fuel"
        defaultValue={50}
        config={{
          marks: [
            { value: 0, label: "0%" },
            { value: 50, label: "50%" },
            { value: 100, label: "100%" },
          ],
          locale: "en",
        }}
      />
    </div>
  );
}
