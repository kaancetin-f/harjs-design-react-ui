"use client";

import { Button, ToggleTip } from "@/lib/ui";

export function ToggleTipFocus() {
  return (
    <ToggleTip content="Focus stays on the button." config={{ focus: { auto: false }, locale: "en" }}>
      <Button variant="outlined" color="gray">
        Keep focus here
      </Button>
    </ToggleTip>
  );
}
