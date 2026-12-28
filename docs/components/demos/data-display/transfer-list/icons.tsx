"use client";

import { Icon, TransferList } from "@/lib/ui";
import { branches } from "./units";

export function TransferListIcons() {
  return (
    <TransferList
      data={branches}
      itemKey={(item) => item.id}
      renderItem={(item) => item.title}
      config={{
        icons: {
          moveRight: <Icon icon="ArrowRight" />,
          moveAllRight: <Icon icon="ChevronBarRight" />,
          moveLeft: <Icon icon="ArrowLeft" />,
          moveAllLeft: <Icon icon="ChevronBarLeft" />,
          expand: <Icon icon="Add" />,
          collapse: <Icon icon="Dash" />,
          search: <Icon icon="Filter" />,
        },
        locale: "en",
      }}
    />
  );
}
