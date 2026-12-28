"use client";

import { useRef } from "react";
import { TreeView } from "@/lib/ui";
import type { Item } from "./types";

const customers: Item[] = [
  { id: "acme", title: "Acme Ltd." },
  { id: "globex", title: "Globex" },
  { id: "initech", title: "Initech (fails the first time)" },
];

export function TreeViewAsync() {
  const failed = useRef(false);

  const loadOrders = async (customer: Item): Promise<Item[]> => {
    await new Promise((resolve) => setTimeout(resolve, 1000));

    if (customer.id === "initech" && !failed.current) {
      failed.current = true;
      throw new Error("Network error");
    }

    return [1, 2, 3].map((order) => ({ id: `${customer.id}-${order}`, title: `Order #${order}` }));
  };

  return (
    <TreeView
      data={customers}
      itemKey={(item) => item.id}
      renderItem={(item) => item.title}
      itemLazy={(item) => !item.title.startsWith("Order")}
      loadItems={loadOrders}
      config={{ title: "Customers", texts: { loadError: "Orders could not be loaded." }, locale: "en" }}
    />
  );
}
