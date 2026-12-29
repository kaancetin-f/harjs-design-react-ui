"use client";

import { Rating } from "@/lib/ui";

export function RatingLabel() {
  return (
    <Rating label="Delivery" description="How fast did your order arrive?" defaultValue={4} config={{ locale: "en" }} />
  );
}
