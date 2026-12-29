"use client";

import { Button, GridSystem, ToggleTip } from "@/lib/ui";

const { Flex } = GridSystem;

const GAPS = [0, 8, 24];

export function ToggleTipGap() {
  return (
    <Flex flexWrap="wrap" alignItems="center" gap="var(--space-12)">
      {GAPS.map((gap) => (
        <ToggleTip key={gap} content={`${gap}px away from the button.`} config={{ gap, locale: "en" }}>
          <Button variant="outlined" color="gray">
            {`${gap}px`}
          </Button>
        </ToggleTip>
      ))}
    </Flex>
  );
}
