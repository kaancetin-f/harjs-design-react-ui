"use client";

import { Icon, Timeline } from "@/lib/ui";

export function TimelineColors() {
  return (
    <Timeline color="gray" variant="surface">
      <Timeline.Item color="green" indicator={<Icon icon="Check" />} title="Tests passed" description="09:12" />
      <Timeline.Item color="red" indicator={<Icon icon="X" />} title="Deploy failed" description="09:20" />
      <Timeline.Item color="blue" indicator={<Icon icon="Upload" />} title="Deploy restarted" description="09:41" />
      <Timeline.Item indicator={<Icon icon="Clock" />} title="Waiting for approval" description="Uses the Timeline color" />
    </Timeline>
  );
}
