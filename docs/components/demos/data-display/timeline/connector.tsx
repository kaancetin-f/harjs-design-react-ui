"use client";

import { Icon, Timeline } from "@/lib/ui";

export function TimelineConnector() {
  return (
    <Timeline config={{ connector: { type: "dashed" } }}>
      <Timeline.Item
        indicator={<Icon icon="Check" />}
        title="Contract signed"
        description="This item sets its own solid line"
        config={{ connector: { type: "solid" } }}
      />
      <Timeline.Item indicator={<Icon icon="Clock" />} title="Kick-off" description="Planned for Monday" />
      <Timeline.Item color="gray" title="First delivery" description="Date to be decided" />
    </Timeline>
  );
}
