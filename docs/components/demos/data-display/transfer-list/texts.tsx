"use client";

import { TransferList } from "@/lib/ui";
import { birimler } from "./units";

export function TransferListTexts() {
  return (
    <TransferList
      data={birimler}
      itemKey={(item) => item.id}
      renderItem={(item) => item.title}
      config={{
        source: {
          title: "Tüm Birimler",
          searchPlaceholder: "Birim ara…",
          selectAllLabel: "Tüm birimleri seç",
          countLabel: (count) => `${count} Birim`,
        },
        target: {
          title: (count) => `Seçilenler (${count})`,
          countLabel: (count) => `${count} Birim`,
          empty: "Gösterilecek birim yok.",
        },
        locale: "tr",
      }}
    />
  );
}
