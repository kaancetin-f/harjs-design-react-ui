"use client";

import { TransferList } from "@/lib/ui";
import { branches } from "./units";

export function TransferListActions() {
  return (
    <TransferList
      data={branches}
      itemKey={(item) => item.id}
      renderItem={(item) => item.title}
      config={{
        action: {
          moveRight: { variant: "filled", color: "primary", label: "Add checked branches" },
          moveAllRight: false,
          moveAllLeft: false,
        },
        locale: "en",
      }}
    />
  );
}
