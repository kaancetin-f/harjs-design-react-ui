"use client";

import { Avatar, GridSystem } from "@/lib/ui";

const { Flex } = GridSystem;

export function AvatarSizes() {
  return (
    <Flex alignItems="center" gap="var(--space-12)">
      <Avatar name="Ayşe Yılmaz" size="sm" />
      <Avatar name="Ayşe Yılmaz" size="md" />
      <Avatar name="Ayşe Yılmaz" size="lg" />
    </Flex>
  );
}
