"use client";

import { GridSystem, Skeleton } from "@/lib/ui";

const { Flex } = GridSystem;

export function SkeletonBasic() {
  return (
    <Flex alignItems="center" gap="var(--space-24)">
      <Skeleton shape="line" />
      <Skeleton shape="circle" />
      <Skeleton shape="block" />
    </Flex>
  );
}
