"use client";

import { Rating } from "@/lib/ui";

export function RatingCount() {
  return <Rating defaultValue={7} config={{ count: 10, locale: "en" }} />;
}
