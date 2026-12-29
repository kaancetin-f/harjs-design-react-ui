"use client";

import { Button, ToggleTip } from "@/lib/ui";

export function ToggleTipArrow() {
  return (
    <ToggleTip content="The arrow points to the button." config={{ arrow: true, locale: "en" }}>
      <Button variant="outlined" color="gray">
        Show arrow
      </Button>
    </ToggleTip>
  );
}
