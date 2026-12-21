"use client";

import { useMemo, useState } from "react";
import { Icon, SearchField } from "@/lib/ui";
import { ICON_PATHS } from "../../../src/components/icons/paths";
import type { Icons } from "../../../src/libs/infrastructure/types";

const ICON_NAMES = Object.keys(ICON_PATHS).sort() as Icons[];

// Foundations → Icons: kütüphanedeki tüm Phosphor (regular) ikonları, ada göre aranabilir.
export function IconGallery() {
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const visible = useMemo(() => {
    const text = query.trim().toLocaleLowerCase("en");
    return text ? ICON_NAMES.filter((name) => name.toLocaleLowerCase("en").includes(text)) : ICON_NAMES;
  }, [query]);

  const handleCopy = async (name: string) => {
    try {
      await navigator.clipboard.writeText(`<Icon icon="${name}" />`);
      setCopied(name);
      window.setTimeout(() => setCopied((current) => (current === name ? null : current)), 1500);
    } catch {
      setCopied(null);
    }
  };

  return (
    <div className="ds-icon-gallery not-prose">
      <SearchField
        size="sm"
        value={query}
        onChange={setQuery}
        placeholder={`Search ${ICON_NAMES.length} icons`}
        aria-label="Search icons"
        config={{ locale: "en" }}
      />
      <ul className="ds-icon-grid">
        {visible.map((name) => (
          <li key={name}>
            <button type="button" onClick={() => handleCopy(name)} aria-label={`Copy ${name} icon code`}>
              <Icon icon={name} size={24} />
              <span>{copied === name ? "Copied" : name}</span>
            </button>
          </li>
        ))}
      </ul>
      {visible.length === 0 && <p className="ds-icon-empty">No icons match “{query}”.</p>}
    </div>
  );
}
