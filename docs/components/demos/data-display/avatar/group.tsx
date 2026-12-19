"use client";

import { Avatar } from "@/lib/ui";

export function AvatarGroupDemo() {
  return (
    <Avatar.Group max={3} size="md">
      <Avatar name="Caner Şanlı" />
      <Avatar name="Kaan Çetin" color="primary" />
      <Avatar name="Deniz Kaya" />
      <Avatar name="Elif Demir" />
      <Avatar name="Mert Arslan" />
    </Avatar.Group>
  );
}
