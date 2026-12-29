"use client";

import { Slider } from "@/lib/ui";

export function SliderMarks() {
  return (
    <div style={{ display: "grid", gap: 24, width: "100%", maxWidth: 400 }}>
      <Slider aria-label="Without labels" defaultValue={40} config={{ marks: [0, 25, 50, 75, 100], locale: "en" }} />
      <Slider
        label="Progress"
        defaultValue={40}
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
