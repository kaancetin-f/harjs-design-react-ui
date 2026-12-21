"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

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
  // refs
  const _root = useRef<HTMLDivElement>(null);

  // states
  const [indicator, setIndicator] = useState<CSSProperties | null>(null);

  // useEffects
  // Aktif seçeneğin konumunu ölç; gösterge oraya kayarak geçer.
  useLayoutEffect(() => {
    const root = _root.current;
    const active = root?.querySelector<HTMLButtonElement>('button[aria-pressed="true"], button[aria-selected="true"]');
    if (!root || !active) return setIndicator(null);
    const measure = () => setIndicator({ width: active.offsetWidth, transform: `translateX(${active.offsetLeft}px)` });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, [value, options.length]);

  return (
    <div ref={_root} className={["ds-segmented", className].filter(Boolean).join(" ")} role={role} aria-label={ariaLabel}>
      {indicator ? <span className="ds-segmented-indicator" style={indicator} aria-hidden="true" /> : null}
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
            {/* Kalın metnin genişliği baştan ayrılır; seçim değişince öğeler kaymaz. */}
            {option.showLabel ? <span className="ds-segmented-label" data-text={option.label}>{option.label}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
