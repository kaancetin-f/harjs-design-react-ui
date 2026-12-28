"use client";

import { TransferList } from "@/lib/ui";
import { permissions } from "./units";

export function TransferListDisabled() {
  return (
    <TransferList
      data={permissions}
      itemKey={(item) => item.id}
      itemDisabled={(item) => item.id === "owner"}
      renderItem={(item) => (
        <span style={{ display: "flex", flexDirection: "column" }}>
          <span>{item.title}</span>
          <span style={{ fontSize: "0.75rem" }}>{item.note}</span>
        </span>
      )}
      config={{ locale: "en" }}
    />
  );
}
