"use client";

import { Slider } from "@/lib/ui";

const COLLISIONS = ["none", "push", "swap"] as const;

export function SliderCollisions() {
  return (
    <div style={{ display: "grid", gap: 24, width: "100%", maxWidth: 400 }}>
      {COLLISIONS.map((collision) => (
        <Slider
          key={collision}
          multiple
          label={collision}
          defaultValue={[30, 60]}
          config={{ showValue: true, thumb: { collision }, locale: "en" }}
        />
      ))}
    </div>
  );
}
