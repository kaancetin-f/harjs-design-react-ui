"use client";

import { useState } from "react";
import { Button, Slider } from "@/lib/ui";

export function SliderControlled() {
  const [volume, setVolume] = useState(40);

  return (
    <div style={{ display: "grid", gap: 24, width: "100%", maxWidth: 400 }}>
      <Slider label="Volume" value={volume} onChange={setVolume} config={{ showValue: true, locale: "en" }} />
      <Button.Group>
        <Button variant="outlined" color="gray" size="sm" onClick={() => setVolume(0)}>
          Mute
        </Button>
        <Button variant="outlined" color="gray" size="sm" onClick={() => setVolume(100)}>
          Max
        </Button>
      </Button.Group>
    </div>
  );
}
