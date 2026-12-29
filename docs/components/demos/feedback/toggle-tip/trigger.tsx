"use client";

import { Button, ToggleTip } from "@/lib/ui";

export function ToggleTipTrigger() {
  return (
    <ToggleTip content="Exports are ready within a few minutes." config={{ locale: "en" }}>
      <Button variant="outlined" color="gray">
        How long does it take?
      </Button>
    </ToggleTip>
  );
}
