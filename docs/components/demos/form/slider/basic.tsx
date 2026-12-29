"use client";

import { Slider } from "@/lib/ui";

export function SliderBasic() {
  return (
    <div style={{ width: "100%", maxWidth: 400 }}>
      <Slider aria-label="Volume" defaultValue={40} config={{ locale: "en" }} />
    </div>
  );
}
