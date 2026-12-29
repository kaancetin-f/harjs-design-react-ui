"use client";

import { Icon, ToggleTip } from "@/lib/ui";

export function ToggleTipIcon() {
  return (
    <ToggleTip
      content="Only workspace admins can change this setting."
      config={{ icon: <Icon icon="Information-Circle-Fill" />, texts: { trigger: "Who can change this?" }, locale: "en" }}
    />
  );
}
