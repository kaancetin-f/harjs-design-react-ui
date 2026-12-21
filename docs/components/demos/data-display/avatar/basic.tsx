"use client";

import { Avatar, GridSystem } from "@/lib/ui";

const { Flex } = GridSystem;

export function AvatarBasic() {
  return (
    <Flex alignItems="center" gap="var(--space-12)">
      <Avatar name="Caner Şanlı" />
      <Avatar name="Kaan Çetin" color="primary" />
      <Avatar />
      <Avatar color="primary" />
    </Flex>
  );
}
