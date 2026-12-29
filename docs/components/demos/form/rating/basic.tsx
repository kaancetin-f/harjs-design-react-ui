"use client";

import { Rating } from "@/lib/ui";

export function RatingBasic() {
  return <Rating defaultValue={3} config={{ locale: "en" }} />;
}
