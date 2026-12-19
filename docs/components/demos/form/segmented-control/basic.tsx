"use client";

import { useState } from "react";
import { SegmentedControl } from "@/lib/ui";

const OPTIONS = ["Day", "Week", "Month"].map((label) => ({
  value: label.toLowerCase(),
  label,
}));

export function SegmentedControlBasic() {
  const [period, setPeriod] = useState("week");

  return (
    <SegmentedControl
      aria-label="Reporting period"
      options={OPTIONS}
      value={period}
      onChange={setPeriod}
      style={{ width: "100%", maxWidth: 456 }}
    />
  );
}
