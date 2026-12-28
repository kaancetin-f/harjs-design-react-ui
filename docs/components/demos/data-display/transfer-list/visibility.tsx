"use client";

import { TransferList } from "@/lib/ui";
import { permissions } from "./units";

export function TransferListVisibility() {
  return (
    <TransferList
      data={permissions}
      itemKey={(item) => item.id}
      renderItem={(item) => item.title}
      defaultValue={["read"]}
      config={{
        search: { target: false },
        selectAll: false,
        checkbox: false,
        locale: "en",
      }}
    />
  );
}
