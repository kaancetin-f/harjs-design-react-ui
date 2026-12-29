"use client";

import { GridSystem, Rating } from "@/lib/ui";

const { Flex } = GridSystem;

const SIZES = ["xs", "sm", "md", "lg"] as const;

export function RatingSizes() {
  return (
    <Flex flexDirection="column" gap="var(--space-16)">
      {SIZES.map((size) => (
        <Rating key={size} size={size} defaultValue={3} aria-label={`Size ${size}`} config={{ locale: "en" }} />
      ))}
    </Flex>
  );
}
