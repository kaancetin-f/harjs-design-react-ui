"use client";

import { Rating } from "@/lib/ui";

export function RatingDisabled() {
  return <Rating label="Delivery" defaultValue={3} disabled config={{ locale: "en" }} />;
}
