"use client";

import { Icon, Timeline } from "@/lib/ui";

export function TimelineBasic() {
  return (
    <Timeline>
      <Timeline.Item indicator={<Icon icon="Check" />} title="Order confirmed" description="13 May 2026" />
      <Timeline.Item indicator={<Icon icon="Upload" />} title="Product shipped" description="15 May 2026">
        We shipped your product via FedEx. It should arrive within 3–5 business days.
      </Timeline.Item>
      <Timeline.Item indicator={<Icon icon="Inbox-Fill" />} title="Order delivered" description="20 May 2026, 10:30" />
    </Timeline>
  );
}
