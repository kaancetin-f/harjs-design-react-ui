"use client";

import { Avatar, GridSystem } from "@/lib/ui";

const { Flex } = GridSystem;

export function AvatarStatus() {
  return (
    <Flex alignItems="center" gap="var(--space-12)">
      <Avatar name="Deniz Kaya" status="online" size="lg" />
      <Avatar name="Mert Arslan" status="away" size="lg" />
      <Avatar name="Elif Demir" status="busy" size="lg" />
    </Flex>
  );
}
