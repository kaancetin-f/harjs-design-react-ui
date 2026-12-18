"use client";

import { useEffect, useState } from "react";
import { Segmented } from "@/components/ds/segmented";
import { MoonIcon, SunIcon } from "@/components/ds/icons";

type Theme = "light" | "dark";

const STORAGE_KEY = "harjs-docs-theme";

function getPreferredTheme(): Theme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    /* private mode / erişim yok */
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
}

export function ThemeToggle() {
  // states
  const [theme, setTheme] = useState<Theme>("light");
  const [ready, setReady] = useState(false);

  // methods
  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* private mode / erişim yok */
    }
  }

  // useEffects
  useEffect(() => {
    const initial = getPreferredTheme();
    setTheme(initial);
    applyTheme(initial);
    setReady(true);

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      try {
        if (localStorage.getItem(STORAGE_KEY)) return;
      } catch {
        /* stored tercih varsa sistem temasını yok say */
      }
      const next = media.matches ? "dark" : "light";
      setTheme(next);
      applyTheme(next);
    };

    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  return (
    <Segmented<Theme>
      className="ds-segmented--theme"
      ariaLabel="Site theme"
      value={ready ? theme : "light"}
      onChange={(next) => {
        if (next !== theme) toggle();
      }}
      options={[
        { value: "light", label: "Light theme", icon: <SunIcon /> },
        { value: "dark", label: "Dark theme", icon: <MoonIcon /> },
      ]}
    />
  );
}

ThemeToggle.displayName = "ThemeToggle";
