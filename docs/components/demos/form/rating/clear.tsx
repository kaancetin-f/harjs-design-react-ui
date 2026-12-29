"use client";

import { Rating } from "@/lib/ui";

export function RatingClear() {
  return <Rating defaultValue={3} config={{ clear: true, locale: "en" }} />;
}
