"use client";

import { Slider } from "@/lib/ui";

const ORIGINS = ["start", "center", "end"] as const;

export function SliderOrigins() {
  return (
    <div style={{ display: "grid", gap: 24, width: "100%", maxWidth: 400 }}>
      {ORIGINS.map((origin) => (
        <Slider
          key={origin}
          label={origin}
          defaultValue={20}
          config={{ min: -50, max: 50, origin, showValue: true, locale: "en" }}
        />
      ))}
    </div>
  );
}
