"use client";

import { Rating } from "@/lib/ui";

const COLORS = [
  "primary",
  "gray",
  "red",
  "orange",
  "yellow",
  "green",
  "teal",
  "cyan",
  "blue",
  "purple",
  "pink",
] as const;

export function RatingColors() {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(9rem, 1fr))",
        gap: "var(--space-16)",
        width: "100%",
      }}
    >
      {COLORS.map((color) => (
        <Rating key={color} label={color} color={color} defaultValue={3} config={{ locale: "en" }} />
      ))}
    </div>
  );
}
