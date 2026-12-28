"use client";

import { useState } from "react";
import { SegmentedControl, TransferList } from "@/lib/ui";
import { branches } from "./units";

export function TransferListTransferMode() {
  const [mode, setMode] = useState<"tree" | "flat">("flat");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, width: "100%" }}>
      <SegmentedControl
        aria-label="Transfer mode"
        options={[
          { value: "flat", label: "Flat" },
          { value: "tree", label: "Tree" },
        ]}
        value={mode}
        onChange={(next) => setMode(next as "tree" | "flat")}
      />
      <TransferList
        data={branches}
        itemKey={(item) => item.id}
        renderItem={(item) => item.title}
        defaultValue={["ankara-1", "ankara-2", "izmir-1"]}
        config={{ transferMode: mode, locale: "en" }}
      />
    </div>
  );
}
