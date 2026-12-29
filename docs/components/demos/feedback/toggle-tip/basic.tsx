"use client";

import { ToggleTip } from "@/lib/ui";

export function ToggleTipBasic() {
  return <ToggleTip content="Prices include VAT." config={{ locale: "en" }} />;
}
