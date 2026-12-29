"use client";

import { Button, ToggleTip } from "@/lib/ui";

export function ToggleTipCloseOnOutside() {
  return (
    <ToggleTip
      content="Click the button again or press Escape to close."
      config={{ close: { outside: false }, locale: "en" }}
    >
      <Button variant="outlined" color="gray">
        Stays open on outside click
      </Button>
    </ToggleTip>
  );
}
