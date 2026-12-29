"use client";

import { Icon, Timeline } from "@/lib/ui";

const VARIANTS = ["filled", "surface", "outlined", "borderless"] as const;

export function TimelineVariants() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(14rem, 1fr))", gap: 32, width: "100%" }}>
      {VARIANTS.map((variant) => (
        <Timeline key={variant} variant={variant}>
          <Timeline.Item indicator={<Icon icon="Add" />} title={variant} description="With an icon" />
          <Timeline.Item indicator={2} title={variant} description="With a number" />
          <Timeline.Item title={variant} description="With the default dot" />
        </Timeline>
      ))}
    </div>
  );
}
