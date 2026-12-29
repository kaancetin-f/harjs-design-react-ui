"use client";

import { Icon, Slider } from "@/lib/ui";

export function SliderThumbIcon() {
  return (
    <div style={{ display: "grid", gap: 24, width: "100%", maxWidth: 400 }}>
      <Slider
        label="Speed"
        size="lg"
        defaultValue={40}
        config={{ thumb: { icon: <Icon icon="GripVertical" size={16} /> }, locale: "en" }}
      />
      <Slider
        multiple
        label="Working hours"
        size="lg"
        variant="filled"
        color="teal"
        defaultValue={[9, 18]}
        config={{
          max: 24,
          showValue: true,
          format: (hour) => `${hour}:00`,
          thumb: { icon: (index) => <Icon icon={index === 0 ? "Clock" : "Check"} size={16} /> },
          locale: "en",
        }}
      />
    </div>
  );
}
