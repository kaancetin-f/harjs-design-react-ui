"use client";

import { Slider } from "@/lib/ui";

export function SliderDisabled() {
  return (
    <div style={{ display: "grid", gap: 24, width: "100%", maxWidth: 400 }}>
      <Slider label="Disabled" disabled defaultValue={40} config={{ showValue: true, locale: "en" }} />
      <Slider label="Read only" readOnly defaultValue={60} config={{ showValue: true, locale: "en" }} />
    </div>
  );
}
