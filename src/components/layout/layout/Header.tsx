"use client";

import React from "react";
import { ILayoutHeaderProps } from "./IProps";
import { useLayoutSider, useLayoutTranslation } from "./context";
import { Icon } from "../../icons";

const Header: React.FC<ILayoutHeaderProps> = ({
  children,
  actions,
  className,
  style,
  menuButton = true,
}) => {
  // refs
  const _headerClassName: string[] = ["har-header", className].filter(Boolean) as string[];

  // hooks
  const ctx = useLayoutSider();
  const t = useLayoutTranslation();

  return (
    <header className={_headerClassName.join(" ")} style={style}>
      {ctx && menuButton ? (
        <button
          type="button"
          className="har-header-menu-toggle"
          aria-expanded={ctx.overlayOpen}
          aria-controls={ctx.siderId}
          aria-label={t(ctx.overlayOpen ? "Layout.Navigation.Close" : "Layout.Navigation.Open")}
          onClick={ctx.toggleOverlay}
        >
          <Icon icon="BulletList" size={20} fill="currentColor" />
        </button>
      ) : null}
      {children}
      {actions != null && (
        <nav className="har-header-actions" aria-label={t("Layout.PageActions")}>
          {actions}
        </nav>
      )}
    </header>
  );
};

Header.displayName = "Layout.Header";
export default Header;
