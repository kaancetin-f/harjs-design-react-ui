"use client";

import { useState } from "react";
import { Slider } from "@/lib/ui";

export function SliderChangeEnd() {
  const [value, setValue] = useState(50);
  const [saved, setSaved] = useState(50);

  return (
    <div style={{ display: "grid", gap: 24, width: "100%", maxWidth: 400 }}>
      <Slider label="Brightness" value={value} onChange={setValue} onChangeEnd={setSaved} config={{ locale: "en" }} />
      <span>
        onChange: {value} · onChangeEnd: {saved}
      </span>
    </div>
  );
}
