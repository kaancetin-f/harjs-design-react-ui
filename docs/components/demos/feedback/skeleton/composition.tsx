"use client";

import { GridSystem, Skeleton } from "@/lib/ui";

const { Flex } = GridSystem;

export function SkeletonComposition() {
  return (
    <div aria-busy="true" style={{ width: "100%", maxWidth: 360 }}>
      <Flex alignItems="center" gap="var(--space-12)" width="100%">
        <Skeleton shape="circle" width={40} />
        <Flex
          flexDirection="column"
          alignItems="stretch"
          gap="var(--space-8)"
          flex={1}
        >
          <Skeleton shape="line" width="60%" />
          <Skeleton shape="line" width="100%" />
        </Flex>
      </Flex>
    </div>
  );
}
