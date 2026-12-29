"use client";

import React from "react";
import IProps from "./IProps";
import "../../../assets/css/components/data-display/badge/styles.css";
import BadgeRibbon from "./Ribbon";
import Utils from "../../../libs/infrastructure/shared/Utils";
import { DEFAULT_OVERFLOW_COUNT, formatBadgeCount, shouldShowBadgeCount } from "./helpers";

const Mark: React.FC<{
  className: string;
  style?: React.CSSProperties;
  dot?: boolean;
  label?: string;
}> = ({ className, style, dot, label }) => (
  <span className={className} style={style} aria-hidden={dot || undefined}>
    {dot ? <span className="har-badge-dot" /> : <span className="har-badge-count">{label}</span>}
  </span>
);

const BadgeBase: React.FC<IProps> = ({
  children,
  variant,
  status,
  color,
  size = "md",
  border = { radius: "full" },
  text,
  count,
  dot,
  icon,
  upperCase,
  disabled,
  className,
  onClick,
  config,
  style,
  ...attributes
}) => {
  // variables
  const iconPosition = icon?.position ?? "start";
  const hasText = !Utils.IsNullOrEmpty(text);
  const hasIcon = Boolean(icon?.element);
  const hasChildren = children != null && children !== false;
  const showCount = shouldShowBadgeCount(count, config?.showZero);
  const markLabel = showCount
    ? formatBadgeCount(count as number | string, config?.overflowCount ?? DEFAULT_OVERFLOW_COUNT)
    : undefined;
  const interactive = typeof onClick === "function";
  const label = hasText && upperCase ? text!.toLocaleUpperCase() : text;
  const isToken = hasIcon;
  // color verilirse palet rengi, yoksa durum tonu sınıf olarak eklenir
  const countTone = color ? undefined : (status ?? "danger");
  const statusTone = color ? undefined : (status ?? "secondary");
  const pulse = !color && status === "information";
  const offset = config?.offset;

  // methods
  const getMarkClassName = (tone: IProps["status"], extra?: string) =>
    [
      "har-badge",
      ...Utils.GetClassName("filled", tone, color, border, size, undefined, extra),
      dot || (!showCount && !isToken) ? "dot" : undefined,
      disabled ? "disabled" : undefined,
      pulse ? "pulse" : undefined,
    ]
      .filter(Boolean)
      .join(" ");

  if (hasChildren) {
    const _hostClassName: string[] = ["har-badge-host"];
    if (disabled) _hostClassName.push("disabled");
    if (className) _hostClassName.push(className);

    return (
      <span {...attributes} className={_hostClassName.join(" ")} style={style}>
        {children}
        {dot || showCount ? (
          <Mark
            className={getMarkClassName(countTone, "overlay")}
            style={
              offset ? { transform: `translate(50%, -50%) translate(${offset[0]}px, ${offset[1]}px)` } : undefined
            }
            dot={dot}
            label={markLabel}
          />
        ) : null}
      </span>
    );
  }

  if (!isToken && (dot || showCount || hasText || status)) {
    if (showCount && !hasText && !dot) {
      return (
        <Mark
          className={[getMarkClassName(countTone), className].filter(Boolean).join(" ")}
          style={style}
          label={markLabel}
        />
      );
    }

    const _statusClassName = [
      "har-badge-status",
      ...Utils.GetClassName(undefined, statusTone, undefined, undefined, size, undefined, className),
      disabled ? "disabled" : undefined,
      pulse ? "pulse" : undefined,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <span {...attributes} className={_statusClassName} style={style} aria-disabled={disabled || undefined}>
        <Mark className={getMarkClassName(statusTone)} dot={dot || !showCount} label={markLabel} />
        {hasText ? <span className="label">{label}</span> : null}
      </span>
    );
  }

  const _tokenClassName = [
    "har-badge",
    "token",
    ...Utils.GetClassName(variant ?? "surface", statusTone, undefined, border, size, undefined, className),
    hasIcon ? `icon-${iconPosition}` : undefined,
    hasIcon && !hasText ? "icon-only" : undefined,
    disabled ? "disabled" : undefined,
    interactive ? "interactive" : undefined,
  ]
    .filter(Boolean)
    .join(" ");

  const body = (
    <>
      {hasIcon && iconPosition === "start" ? <span className="icon">{icon!.element}</span> : null}
      {hasText ? <span className="label">{label}</span> : null}
      {hasIcon && iconPosition === "end" ? <span className="icon">{icon!.element}</span> : null}
    </>
  );

  if (interactive) {
    return (
      <button
        type="button"
        {...(attributes as React.ButtonHTMLAttributes<HTMLButtonElement>)}
        className={_tokenClassName}
        style={style}
        disabled={disabled}
        onClick={onClick as React.MouseEventHandler<HTMLButtonElement>}
      >
        {body}
      </button>
    );
  }

  return (
    <span {...attributes} className={_tokenClassName} style={style} aria-disabled={disabled || undefined}>
      {body}
    </span>
  );
};

type BadgeComponent = typeof BadgeBase & { Ribbon: typeof BadgeRibbon };

const Badge = BadgeBase as BadgeComponent;
Badge.Ribbon = BadgeRibbon;
Badge.displayName = "Badge";

export default Badge;
