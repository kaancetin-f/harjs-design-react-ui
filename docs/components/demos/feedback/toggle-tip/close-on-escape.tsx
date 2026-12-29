"use client";

import { Button, ToggleTip } from "@/lib/ui";

export function ToggleTipCloseOnEscape() {
  return (
    <ToggleTip content="Escape does not close this one." config={{ close: { escape: false }, locale: "en" }}>
      <Button variant="outlined" color="gray">
        Stays open on Escape
      </Button>
    </ToggleTip>
  );
}
