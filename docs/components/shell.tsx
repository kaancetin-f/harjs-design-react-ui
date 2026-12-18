"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { navigation } from "@/lib/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { CloseIcon, CollapseIcon, ExpandIcon, SearchIcon } from "@/components/ds/icons";

const SIDEBAR_SCROLL_KEY = "harjs-docs-sidebar-scroll";
const OPTIONS_QUERY = "(min-width: 1280px)";

type DocsLayout = {
  optionsSlot: HTMLElement | null;
  optionsOpen: boolean;
  setOptionsOpen: (open: boolean) => void;
  figma?: string;
};

const DocsLayoutContext = createContext<DocsLayout>({
  optionsSlot: null,
  optionsOpen: false,
  setOptionsOpen: () => {},
});

export const useDocsLayout = () => useContext(DocsLayoutContext);

function scrollSidebarToActive(nav: HTMLElement) {
  const active = nav.querySelector<HTMLElement>(".ds-nav-link[data-active='true']");
  if (!active) {
    try {
      const saved = sessionStorage.getItem(SIDEBAR_SCROLL_KEY);
      if (saved) nav.scrollTop = Number(saved);
    } catch {
      /* private mode */
    }
    return;
  }
  const navRect = nav.getBoundingClientRect();
  const activeRect = active.getBoundingClientRect();
  if (activeRect.top < navRect.top || activeRect.bottom > navRect.bottom)
    nav.scrollTop += activeRect.top - navRect.top - nav.clientHeight / 2 + activeRect.height / 2;
}

export function DocsShell({
  children,
  currentPath,
  figma,
}: {
  children: ReactNode;
  currentPath: string;
  figma?: string;
}) {
  // refs
  const _nav = useRef<HTMLElement>(null);
  const _search = useRef<HTMLInputElement>(null);

  // states
  const [collapsed, setCollapsed] = useState(false);
  const [query, setQuery] = useState("");
  const [optionsSlot, setOptionsSlot] = useState<HTMLElement | null>(null);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [modifier, setModifier] = useState("Ctrl");

  // hooks
  const layout = useMemo(
    () => ({ optionsSlot, optionsOpen, setOptionsOpen, figma }),
    [optionsSlot, optionsOpen, figma],
  );

  // variables
  const needle = query.trim().toLocaleLowerCase("en");
  const groups = navigation.map((item) =>
    item.type === "link"
      ? { title: null, items: [{ title: item.title, href: item.href }] }
      : { title: item.title, items: item.items },
  );
  const visibleGroups = groups
    .map((group) => ({
      ...group,
      items: needle
        ? group.items.filter((link) => link.title.toLocaleLowerCase("en").includes(needle))
        : group.items,
    }))
    .filter((group) => group.items.length > 0);

  const _shellClassName: string[] = ["ds-shell"];
  if (collapsed) _shellClassName.push("collapsed");
  if (optionsOpen && optionsSlot) _shellClassName.push("options-open");

  // methods
  const closeOptions = useCallback(() => setOptionsOpen(false), []);

  // useEffects
  useEffect(() => {
    setModifier(/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl");
    setCollapsed(window.matchMedia("(max-width: 700px)").matches);
    // Geniş ekranda seçenek paneli Caner'in sitesindeki gibi açık başlar.
    setOptionsOpen(window.matchMedia(OPTIONS_QUERY).matches);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(max-width: 700px)").matches) setCollapsed(true);
  }, [currentPath]);

  useLayoutEffect(() => {
    const nav = _nav.current;
    if (!nav) return;
    scrollSidebarToActive(nav);
    const onScroll = () => {
      try {
        sessionStorage.setItem(SIDEBAR_SCROLL_KEY, String(nav.scrollTop));
      } catch {
        /* private mode */
      }
    };
    nav.addEventListener("scroll", onScroll, { passive: true });
    return () => nav.removeEventListener("scroll", onScroll);
  }, [currentPath]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCollapsed(false);
        window.requestAnimationFrame(() => _search.current?.focus());
      }
      if (event.key === "Escape" && optionsOpen && !event.defaultPrevented) closeOptions();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [optionsOpen, closeOptions]);

  return (
    <DocsLayoutContext.Provider value={layout}>
      <div className={_shellClassName.join(" ")}>
        <aside className="ds-sidebar" id="ds-sidebar">
          <Link href="/" className="ds-brand">
            HarJS Design System
          </Link>
          <button
            type="button"
            className="ds-icon-button ds-sidebar-toggle"
            aria-label={collapsed ? "Expand menu" : "Collapse menu"}
            aria-expanded={!collapsed}
            aria-controls="ds-sidebar-nav"
            onClick={() => setCollapsed((value) => !value)}
          >
            {collapsed ? <ExpandIcon /> : <CollapseIcon />}
          </button>

          <div className="ds-search" data-has-value={!!query}>
            <SearchIcon className="ds-search-icon" />
            <input
              ref={_search}
              type="search"
              placeholder="Search..."
              aria-label="Search components"
              aria-controls="ds-sidebar-nav"
              aria-keyshortcuts="Meta+K Control+K"
              autoComplete="off"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") setQuery("");
              }}
            />
            {query ? (
              <button
                type="button"
                className="ds-search-clear"
                aria-label="Clear navigation search"
                onClick={() => {
                  setQuery("");
                  _search.current?.focus();
                }}
              >
                <CloseIcon />
              </button>
            ) : (
              <span className="ds-search-shortcut" aria-hidden>
                <kbd>{modifier}</kbd>
                <kbd>K</kbd>
              </span>
            )}
          </div>

          <nav ref={_nav} id="ds-sidebar-nav" className="ds-nav" aria-label="Documentation">
            {visibleGroups.map((group) => (
              <div key={group.title ?? group.items[0].href} className="ds-nav-group">
                {group.title ? <h2>{group.title}</h2> : null}
                {group.items.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="ds-nav-link"
                    data-active={currentPath === link.href}
                    aria-current={currentPath === link.href ? "page" : undefined}
                    scroll={false}
                  >
                    {link.title}
                  </Link>
                ))}
              </div>
            ))}
            {visibleGroups.length === 0 ? <p className="ds-nav-empty">No results</p> : null}
          </nav>

          <div className="ds-sidebar-links">
            <a href="https://www.npmjs.com/package/@harjs/react-ui" target="_blank" rel="noreferrer">
              npm
            </a>
            <a href="https://github.com/kaancetin-f/harjs-design-react-ui" target="_blank" rel="noreferrer">
              GitHub
            </a>
          </div>
        </aside>

        <main className="ds-main">
          <div className="ds-top-theme">
            <ThemeToggle />
          </div>
          <article className="ds-content">{children}</article>
        </main>

        <div className="ds-options-slot" ref={setOptionsSlot} data-open={optionsOpen} />
      </div>
    </DocsLayoutContext.Provider>
  );
}

DocsShell.displayName = "DocsShell";
