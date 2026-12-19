"use client";

import { GridSystem, SegmentedControl } from "@/lib/ui";

const { Flex } = GridSystem;

const OPTIONS = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year", disabled: true },
];

export function SegmentedControlSizes() {
  return (
    <div style={{ width: "100%", maxWidth: 456 }}>
      <Flex
        flexDirection="column"
        alignItems="stretch"
        gap="var(--space-16)"
        width="100%"
      >
        <SegmentedControl
          aria-label="Period, small"
          size="sm"
          options={OPTIONS}
        />
        <SegmentedControl aria-label="Period, medium" options={OPTIONS} />
      </Flex>
    </div>
  );
}
