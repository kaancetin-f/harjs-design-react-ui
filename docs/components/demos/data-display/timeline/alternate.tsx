"use client";

import { Icon, Timeline } from "@/lib/ui";

export function TimelineAlternate() {
  return (
    <Timeline variant="outlined" config={{ side: "alternate" }}>
      <Timeline.Item
        opposite="13 May"
        indicator={<Icon icon="CreditCard" />}
        title="Placed order"
        description="Paid by card"
      />
      <Timeline.Item
        opposite="14 May"
        indicator={<Icon icon="Clock" />}
        title="Prepared order"
        description="Packed at the warehouse"
      />
      <Timeline.Item
        opposite="16 May"
        indicator={<Icon icon="Check" />}
        title="Order delivered"
        description="Left at the front desk"
      />
    </Timeline>
  );
}
