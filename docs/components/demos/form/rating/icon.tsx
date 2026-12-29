"use client";

import { Icon, Rating } from "@/lib/ui";

export function RatingIcon() {
  return <Rating color="red" defaultValue={3} config={{ icon: <Icon icon="Heart-Fill" />, locale: "en" }} />;
}
