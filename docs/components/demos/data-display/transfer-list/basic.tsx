"use client";

import { useState } from "react";
import { TransferList } from "@/lib/ui";
import { branches } from "./units";

export function TransferListBasic() {
  const [value, setValue] = useState<(string | number)[]>([]);

  return (
    <TransferList
      data={branches}
      itemKey={(item) => item.id}
      renderItem={(item) => item.title}
      value={value}
      onChange={setValue}
      config={{ locale: "en" }}
    />
  );
}
