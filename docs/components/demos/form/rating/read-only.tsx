"use client";

import { GridSystem, Rating } from "@/lib/ui";

const { Flex } = GridSystem;

export function RatingReadOnly() {
  return (
    <Flex flexDirection="column" gap="var(--space-16)">
      <Rating readOnly value={3} config={{ locale: "en" }} />
      <Rating readOnly value={4.3} config={{ locale: "en" }} />
    </Flex>
  );
}
