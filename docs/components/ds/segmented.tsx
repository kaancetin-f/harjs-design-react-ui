"use client";

import type { ReactNode } from "react";

export type SegmentedOption<T extends string> = {
  value: T;
  label: string;
  icon?: ReactNode;
  showLabel?: boolean;
};

// Caner'in sitesindeki segmented kontrol: tema seçici ve Preview/Code sekmeleri bununla kurulur.
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  role = "group",
  className,
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  role?: "group" | "tablist";
  className?: string;
}) {
  return (
    <div className={["ds-segmented", className].filter(Boolean).join(" ")} role={role} aria-label={ariaLabel}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role={role === "tablist" ? "tab" : undefined}
            aria-selected={role === "tablist" ? active : undefined}
            aria-pressed={role === "group" ? active : undefined}
            aria-label={option.showLabel ? undefined : option.label}
            title={option.showLabel ? undefined : option.label}
            onClick={() => onChange(option.value)}
          >
            {option.icon}
            {option.showLabel ? <span>{option.label}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
