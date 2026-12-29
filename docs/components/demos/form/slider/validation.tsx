"use client";

import { useState } from "react";
import { Slider } from "@/lib/ui";

export function SliderValidation() {
  const [seats, setSeats] = useState(2);

  return (
    // Doğrulama metni açılıp kapanırken slider yerinde kalsın: alan önceden ayrılır
    <div style={{ width: "100%", maxWidth: 400, minHeight: "var(--space-80)" }}>
      <Slider
        label="Seats"
        value={seats}
        onChange={setSeats}
        validation={seats < 5 ? { text: "Choose at least 5 seats" } : undefined}
        config={{ max: 20, showValue: true, locale: "en" }}
      />
    </div>
  );
}
