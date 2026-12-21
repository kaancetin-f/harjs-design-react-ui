"use client";

import { useEffect, useRef } from "react";
import { SearchField } from "@/lib/ui";

export function SearchFieldShortcut() {
  const _field = useRef<HTMLDivElement>(null);

  // ⌘K / Ctrl+K kısayolu gerçekten çalışsın diye alanı odaklar.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        _field.current?.querySelector("input")?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div ref={_field}>
      <SearchField placeholder="Search resources..." shortcut={["⌘", "K"]} />
    </div>
  );
}
