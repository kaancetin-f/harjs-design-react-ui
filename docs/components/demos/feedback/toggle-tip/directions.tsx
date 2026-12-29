"use client";

import { Button, GridSystem, ToggleTip } from "@/lib/ui";

const { Flex } = GridSystem;

const DIRECTIONS = [
  { value: "top", text: "Top" },
  { value: "right", text: "Right" },
  { value: "bottom", text: "Bottom" },
  { value: "left", text: "Left" },
] as const;

export function ToggleTipDirections() {
  return (
    <Flex flexWrap="wrap" alignItems="center" gap="var(--space-12)">
      {DIRECTIONS.map(({ value, text }) => (
        <ToggleTip
          key={value}
          content={`Preferred side: ${value}`}
          config={{ direction: value, arrow: true, locale: "en" }}
        >
          <Button variant="outlined" color="gray">
            {text}
          </Button>
        </ToggleTip>
      ))}
    </Flex>
  );
}
