"use client";

import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type IProps from "./IProps";
import "../../../assets/css/components/feedback/toggle-tip/styles.css";
import { getArrowOffset, getSettings } from "./helpers";
import { calculateTooltipPosition, type TooltipDirection } from "../tooltip/position";
import Button from "../../form/button";
import { Icon } from "../../icons";
import Utils from "../../../libs/infrastructure/shared/Utils";
import useTranslation from "../../../libs/core/application/hooks/useTranslation";
import IToggleTipLocale from "../../../libs/core/application/locales/toggle-tip/IToggleTipLocale";
import ToggleTipTR from "../../../libs/core/application/locales/toggle-tip/tr";
import ToggleTipEN from "../../../libs/core/application/locales/toggle-tip/en";

const EXIT_MS = 180;

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Escape'i kendi yöneten katmanlar. */
const OVERLAYS =
  ".har-toggle-tip.is-entered, .har-popover.is-entered, .har-select-options, .har-date-calendar, .har-modal-wrapper.opened, .har-drawer-wrapper.opened";

const visibleFocusable = (root: HTMLElement | null) =>
  root
    ? [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((node) => node.getClientRects().length > 0)
    : [];

// Katmanlar body'nin sonuna eklendiği için DOM'da panelden sonra gelen, panelin üstünde açılmıştır
const hasOverlayAbove = (panel: HTMLElement) =>
  [...document.querySelectorAll(OVERLAYS)].some(
    (node) => panel.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING,
  );

const ToggleTip: React.FC<IProps> = ({
  children,
  content,
  size = "md",
  open,
  defaultOpen = false,
  onOpenChange,
  config,
  className,
  style,
  onMouseDown,
  onKeyDown,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  ...attributes
}) => {
  // refs
  const _trigger = useRef<HTMLSpanElement>(null);
  const _panel = useRef<HTMLDivElement>(null);
  const _positionFrame = useRef(0);
  // Panel portal'da olduğundan içerisi/dışarısı ayrımı DOM'a göre değil, React ağacından gelen olaya göre yapılır
  const _inside = useRef(false);
  const _changeOpen = useRef<(next: boolean) => void>(() => {});
  const _restoreFocus = useRef(true);

  // states
  const [mounted, setMounted] = useState(false);
  const [uncontrolled, setUncontrolled] = useState(defaultOpen);
  const [entered, setEntered] = useState(false);
  const [exited, setExited] = useState(true);
  const [resolvedDirection, setResolvedDirection] = useState<TooltipDirection>(config?.direction ?? "top");

  // hooks
  const { t } = useTranslation<IToggleTipLocale>(String(config?.locale ?? "tr"), {
    tr: { ...ToggleTipTR },
    en: { ...ToggleTipEN },
  });
  const id = useId();

  // variables
  const { direction, arrow, gap, closeOnEscape, closeOnOutside, autoFocus, restoreFocus } = getSettings(config);
  const isOpen = open?.get ?? uncontrolled;
  // Çıkış animasyonu bitene kadar paneli DOM'da tut
  const visible = isOpen || !exited;
  const panelId = `${id}-panel`;
  const contentId = `${id}-content`;
  const isPlainText = typeof content === "string" || typeof content === "number";
  _restoreFocus.current = restoreFocus;

  // methods
  const changeOpen = (next: boolean) => {
    if (open) open.set(next);
    else setUncontrolled(next);
    onOpenChange?.(next);
  };
  _changeOpen.current = changeOpen;

  const focusTrigger = () => visibleFocusable(_trigger.current)[0]?.focus({ preventScroll: true });

  const updatePosition = useCallback(() => {
    const trigger = _trigger.current;
    const panel = _panel.current;
    if (!trigger || !panel) return;

    const triggerRect = trigger.getBoundingClientRect();
    const { width, height } = panel.getBoundingClientRect();
    const next = calculateTooltipPosition({
      triggerRect,
      tooltipRect: { width, height },
      direction,
      viewport: { width: window.innerWidth, height: window.innerHeight },
      offset: gap,
    });
    const arrowOffset = getArrowOffset({
      triggerRect,
      panelRect: { top: next.top, left: next.left, width, height },
      direction: next.direction,
    });

    panel.style.top = `${next.top}px`;
    panel.style.left = `${next.left}px`;
    panel.style.setProperty("--_toggle-tip-arrow", `${arrowOffset}px`);
    setResolvedDirection(next.direction);
  }, [direction, gap]);

  const schedulePosition = useCallback(() => {
    if (_positionFrame.current) return;
    _positionFrame.current = window.requestAnimationFrame(() => {
      _positionFrame.current = 0;
      updatePosition();
    });
  }, [updatePosition]);

  const markInside = () => {
    _inside.current = true;
  };

  // Satır ya da kart gibi tıklanabilir bir kapsayıcı, tetikleyici ve panel tıklamalarıyla tetiklenmesin
  const handleWrapperClick = (event: React.MouseEvent<HTMLSpanElement>) => event.stopPropagation();

  const handleTriggerClick = (event: React.MouseEvent<HTMLSpanElement>) => {
    // Disabled butona tıklama, tarayıcıya göre sarmalayıcıya ulaşabilir
    if (event.defaultPrevented || _trigger.current?.firstElementChild?.matches(":disabled")) return;
    changeOpen(!isOpen);
  };

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLSpanElement>) => {
    if (!isOpen || event.key !== "Tab" || event.shiftKey) return;

    // Panel body'nin sonunda durur; Tab sırasında tetikleyiciden hemen sonra gelmesi sağlanır
    const first = visibleFocusable(_panel.current)[0];
    if (!first) return;
    event.preventDefault();
    first.focus();
  };

  const handlePanelMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    onMouseDown?.(event);
    // Tetikleyicinin içinde bulunduğu Popover bunu dışarı tıklama sayıp kapanmasın
    event.stopPropagation();
  };

  const handlePanelKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.key !== "Tab" || !_panel.current?.contains(event.target as Node)) return;

    const nodes = visibleFocusable(_panel.current);
    const active = document.activeElement;

    if (event.shiftKey) {
      if (active !== _panel.current && active !== nodes[0]) return;
      event.preventDefault();
      focusTrigger();
      return;
    }

    // Focus tetikleyiciye alınır, tarayıcı oradan sayfadaki bir sonraki öğeye geçer
    if (nodes.length === 0 || active === nodes[nodes.length - 1]) focusTrigger();
  };

  // useEffects
  useEffect(() => setMounted(true), []);

  // Kapanırken çıkış animasyonunun süresi kadar bekle
  useEffect(() => {
    if (isOpen) {
      setExited(false);
      return;
    }

    setEntered(false);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setExited(true);
      return;
    }

    const timeout = window.setTimeout(() => setExited(true), EXIT_MS);
    return () => window.clearTimeout(timeout);
  }, [isOpen]);

  // Panel ölçülüp yerleştirildikten sonra görünür olur
  useLayoutEffect(() => {
    if (!isOpen || !mounted) return;

    let inner = 0;
    const outer = window.requestAnimationFrame(() => {
      inner = window.requestAnimationFrame(() => setEntered(true));
    });

    return () => {
      window.cancelAnimationFrame(outer);
      window.cancelAnimationFrame(inner);
    };
  }, [isOpen, mounted]);

  // Açıkken içerik, tetikleyici ya da sayfa değiştikçe konumu güncelle
  useLayoutEffect(() => {
    if (!isOpen || !mounted) return;

    updatePosition();

    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedulePosition) : null;
    if (_panel.current) observer?.observe(_panel.current);
    if (_trigger.current) observer?.observe(_trigger.current);
    window.addEventListener("resize", schedulePosition);
    window.addEventListener("scroll", schedulePosition, { capture: true, passive: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", schedulePosition);
      window.removeEventListener("scroll", schedulePosition, true);
      window.cancelAnimationFrame(_positionFrame.current);
      _positionFrame.current = 0;
    };
  }, [isOpen, mounted, updatePosition, schedulePosition]);

  // Panel görünür olunca focus'u içeri al
  useEffect(() => {
    if (!isOpen || !entered || !autoFocus) return;
    (visibleFocusable(_panel.current)[0] ?? _panel.current)?.focus({ preventScroll: true });
  }, [isOpen, entered, autoFocus]);

  // Kapanınca, kullanıcı başka bir öğeye geçmediyse focus'u tetikleyiciye geri ver
  useEffect(() => {
    if (!isOpen || !mounted) return;

    const panel = _panel.current;
    return () => {
      const active = document.activeElement;
      if (!_restoreFocus.current || (active !== document.body && !panel?.contains(active))) return;
      focusTrigger();
    };
  }, [isOpen, mounted]);

  // Escape capture aşamasında yakalanır ki arkadaki Modal ya da Drawer da kapanmasın
  useEffect(() => {
    if (!isOpen || !closeOnEscape) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !_panel.current || hasOverlayAbove(_panel.current)) return;
      event.preventDefault();
      event.stopPropagation();
      _changeOpen.current(false);
    };

    window.addEventListener("keydown", handleEscape, true);
    return () => window.removeEventListener("keydown", handleEscape, true);
  }, [isOpen, closeOnEscape]);

  // İşaret window capture'da sıfırlanır, markInside ile konur, window bubble'da okunur
  useEffect(() => {
    if (!isOpen || !closeOnOutside) return;

    const reset = () => {
      _inside.current = false;
    };
    const handleOutside = () => {
      if (!_inside.current) _changeOpen.current(false);
    };

    window.addEventListener("pointerdown", reset, true);
    window.addEventListener("focusin", reset, true);
    window.addEventListener("pointerdown", handleOutside);
    window.addEventListener("focusin", handleOutside);

    return () => {
      window.removeEventListener("pointerdown", reset, true);
      window.removeEventListener("focusin", reset, true);
      window.removeEventListener("pointerdown", handleOutside);
      window.removeEventListener("focusin", handleOutside);
    };
  }, [isOpen, closeOnOutside]);

  // variables
  const _toggleTipClassName: string[] = [
    "har-toggle-tip",
    resolvedDirection,
    ...Utils.GetClassName(undefined, undefined, undefined, undefined, size),
  ];
  if (arrow) _toggleTipClassName.push("has-arrow");
  if (entered) _toggleTipClassName.push("is-entered");
  if (className) _toggleTipClassName.push(className);

  const trigger = children ?? (
    <Button
      variant="borderless"
      color="gray"
      shape="circle"
      size={size}
      icon={{ element: config?.icon ?? <Icon icon="Info" /> }}
      aria-label={config?.texts?.trigger ?? t("ToggleTip.Trigger")}
    />
  );

  return (
    <span
      className="har-toggle-tip-wrapper"
      onClick={handleWrapperClick}
      onPointerDownCapture={markInside}
      onFocusCapture={markInside}
    >
      <span ref={_trigger} className="trigger" onClick={handleTriggerClick} onKeyDown={handleTriggerKeyDown}>
        {React.isValidElement<React.AriaAttributes>(trigger)
          ? React.cloneElement(trigger, {
              "aria-expanded": isOpen,
              "aria-haspopup": "dialog",
              "aria-controls": visible ? panelId : undefined,
            })
          : trigger}
      </span>

      {mounted &&
        visible &&
        createPortal(
          <div
            {...attributes}
            ref={_panel}
            id={panelId}
            className={_toggleTipClassName.join(" ")}
            style={style}
            role="dialog"
            aria-label={ariaLabelledBy ? undefined : (ariaLabel ?? config?.texts?.panel ?? t("ToggleTip.Panel"))}
            aria-labelledby={ariaLabelledBy}
            aria-describedby={ariaDescribedBy ?? (isPlainText ? contentId : undefined)}
            tabIndex={-1}
            onMouseDown={handlePanelMouseDown}
            onKeyDown={handlePanelKeyDown}
          >
            <div id={contentId} className="content">
              {content}
            </div>
          </div>,
          document.body,
        )}
    </span>
  );
};

ToggleTip.displayName = "ToggleTip";

export default ToggleTip;
