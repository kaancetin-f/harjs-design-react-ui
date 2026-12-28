"use client";

import { Chip, TransferList } from "@/lib/ui";
import { branches } from "./units";

export function TransferListRender() {
  return (
    <TransferList
      data={branches}
      itemKey={(item) => item.id}
      defaultValue={["izmir-1", "izmir-2"]}
      config={{ transferMode: "flat", counter: false, locale: "en" }}
      renderItem={(item, { group, selectedCount, totalCount, side, parents }) =>
        group ? (
          <span style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
            {item.title}
            <Chip size="xs" color={selectedCount > 0 ? "blue" : "gray"} text={`${selectedCount} of ${totalCount}`} />
          </span>
        ) : (
          <span style={{ display: "flex", flexDirection: "column" }}>
            <span>{item.title}</span>
            {side === "target" ? (
              <span style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>
                {parents.map((parent) => parent.title).join(" / ")}
              </span>
            ) : null}
          </span>
        )
      }
    />
  );
}
