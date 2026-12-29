"use client";

import { Button, GridSystem, ToggleTip } from "@/lib/ui";

const { Flex } = GridSystem;

const SIZES = ["xs", "sm", "md", "lg"] as const;

export function ToggleTipSizes() {
  return (
    <Flex flexWrap="wrap" alignItems="center" gap="var(--space-12)">
      {SIZES.map((size) => (
        <ToggleTip key={size} size={size} content={`This is the ${size} size.`} config={{ locale: "en" }}>
          <Button size={size} variant="outlined" color="gray">
            {size}
          </Button>
        </ToggleTip>
      ))}
    </Flex>
  );
}
