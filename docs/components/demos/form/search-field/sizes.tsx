"use client";

import { GridSystem, SearchField } from "@/lib/ui";

const { Flex } = GridSystem;

export function SearchFieldSizes() {
  return (
    <div style={{ width: "100%", maxWidth: 360 }}>
      <Flex
        flexDirection="column"
        alignItems="stretch"
        gap="var(--space-16)"
        width="100%"
      >
        <SearchField size="sm" placeholder="Search resources..." />
        <SearchField size="md" placeholder="Search resources..." />
        <SearchField size="lg" placeholder="Search resources..." />
      </Flex>
    </div>
  );
}
