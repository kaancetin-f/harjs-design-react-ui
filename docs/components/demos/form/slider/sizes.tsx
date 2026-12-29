"use client";

import { Slider } from "@/lib/ui";

const SIZES = ["sm", "md", "lg"] as const;

export function SliderSizes() {
  return (
    <div style={{ display: "grid", gap: 24, width: "100%", maxWidth: 400 }}>
      {SIZES.map((size) => (
        <Slider key={size} label={size} size={size} defaultValue={40} config={{ locale: "en" }} />
      ))}
    </div>
  );
}
