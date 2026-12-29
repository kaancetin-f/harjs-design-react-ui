"use client";

import { Icon, Timeline } from "@/lib/ui";

const SIZES = ["sm", "md", "lg", "xl"] as const;

export function TimelineSizes() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(14rem, 1fr))", gap: 32, width: "100%" }}>
      {SIZES.map((size) => (
        <Timeline key={size} size={size}>
          <Timeline.Item indicator={<Icon icon="Add" />} title={`Created (${size})`} description="Sage opened the project" />
          <Timeline.Item indicator={<Icon icon="Check" />} title="Completed" description="Sage closed the project" />
        </Timeline>
      ))}
    </div>
  );
}
