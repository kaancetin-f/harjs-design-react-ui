"use client";

import { useState } from "react";
import { GridSystem, Switch, ToggleTip } from "@/lib/ui";

const { Flex } = GridSystem;

export function ToggleTipControlled() {
  const [open, setOpen] = useState(false);

  return (
    <Flex flexWrap="wrap" alignItems="center" gap="var(--space-16)">
      {/* close.outside kapalı: Switch'e basmak paneli önce kapatıp sonra yeniden açmasın */}
      <ToggleTip
        content="Opened by the button or the switch."
        open={{ get: open, set: setOpen }}
        config={{ close: { outside: false }, focus: { auto: false }, locale: "en" }}
      />
      <Switch label="Open" checked={open} onChange={() => setOpen((value) => !value)} />
    </Flex>
  );
}
