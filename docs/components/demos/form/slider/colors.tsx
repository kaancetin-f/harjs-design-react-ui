"use client";

import { Slider } from "@/lib/ui";

const COLORS = ["primary", "gray", "red", "orange", "green", "teal", "blue", "purple", "pink"] as const;

export function SliderColors() {
  return (
    <div style={{ display: "grid", gap: 24, width: "100%", maxWidth: 400 }}>
      {COLORS.map((color) => (
        <Slider key={color} label={color} color={color} defaultValue={40} config={{ locale: "en" }} />
      ))}
    </div>
  );
}
