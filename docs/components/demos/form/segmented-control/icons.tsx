"use client";

import { GridSystem, Icon, SegmentedControl } from "@/lib/ui";

const { Flex } = GridSystem;

export function SegmentedControlIcons() {
  return (
    <div style={{ width: "100%", maxWidth: 456 }}>
      <Flex
        flexDirection="column"
        alignItems="stretch"
        gap="var(--space-24)"
        width="100%"
      >
        <SegmentedControl
          aria-label="Layout"
          style={{ width: 120, alignSelf: "flex-start" }}
          options={[
            {
              value: "grid",
              icon: <Icon icon="SquaresFour" />,
              "aria-label": "SquaresFour",
            },
            {
              value: "list",
              icon: <Icon icon="ListBullets" />,
              "aria-label": "List",
            },
          ]}
        />
        <SegmentedControl
          aria-label="Delivery method"
          options={[
            { value: "email", icon: <Icon icon="Envelope" />, label: "Email" },
            { value: "push", icon: <Icon icon="Bell" />, label: "Push" },
          ]}
        />
      </Flex>
    </div>
  );
}
