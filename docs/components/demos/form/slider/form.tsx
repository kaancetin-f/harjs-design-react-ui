"use client";

import { useState } from "react";
import { Button, Slider } from "@/lib/ui";

export function SliderForm() {
  const [result, setResult] = useState("");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setResult(`volume: ${data.get("volume")}, price: ${data.getAll("price").join(" – ")}`);
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: "grid", gap: 24, width: "100%", maxWidth: 400 }}>
      <Slider name="volume" label="Volume" defaultValue={40} config={{ showValue: true, locale: "en" }} />
      <Slider multiple name="price" label="Price" defaultValue={[20, 80]} config={{ showValue: true, locale: "en" }} />
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <Button type="submit" size="sm">
          Submit
        </Button>
        <span>{result}</span>
      </div>
    </form>
  );
}
