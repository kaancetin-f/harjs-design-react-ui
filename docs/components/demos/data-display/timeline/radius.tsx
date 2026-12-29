"use client";

import { Icon, Timeline } from "@/lib/ui";

export function TimelineRadius() {
  return (
    <Timeline size="lg" variant="surface" border={{ radius: "8" }}>
      <Timeline.Item indicator={<Icon icon="Document" />} title="Draft written" description="Monday" />
      <Timeline.Item indicator={<Icon icon="Eye" />} title="In review" description="Wednesday" />
    </Timeline>
  );
}
