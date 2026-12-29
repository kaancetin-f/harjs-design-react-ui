"use client";

import { Slider } from "@/lib/ui";

const VARIANTS = ["outlined", "filled"] as const;

export function SliderVariants() {
  return (
    <div style={{ display: "grid", gap: 24, width: "100%", maxWidth: 400 }}>
      {VARIANTS.map((variant) => (
        <Slider key={variant} label={variant} variant={variant} defaultValue={40} config={{ locale: "en" }} />
      ))}
    </div>
  );
}
