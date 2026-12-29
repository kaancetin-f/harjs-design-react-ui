"use client";

import { Rating } from "@/lib/ui";

export function RatingHalf() {
  return <Rating defaultValue={3.5} config={{ half: true, locale: "en" }} />;
}
