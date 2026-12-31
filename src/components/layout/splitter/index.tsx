"use client";

import React, { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type IProps from "./IProps";
import type { ISplitterPanelProps } from "./IProps";
import "../../../assets/css/components/layout/splitter/styles.css";
import Handle from "./Handle";
import Panel from "./Panel";
import { SplitterContext, useSplitter } from "./context";
import {
  getHandleRange,
  isAbsolute,
  isCollapsedAt,
  isSameSize,
  moveHandle,
  resolvePanels,
  setPanelSize,
  toPercent,
  toSize,
} from "./helpers";
import type { SplitterMetrics, SplitterPanelState, SplitterSize } from "./helpers";
import Utils from "../../../libs/infrastructure/shared/Utils";
import useTranslation from "../../../libs/core/application/hooks/useTranslation";
import ISplitterLocale from "../../../libs/core/application/locales/splitter/ISplitterLocale";
import SplitterTR from "../../../libs/core/application/locales/splitter/tr";
import SplitterEN from "../../../libs/core/application/locales/splitter/en";

type PanelElement = React.ReactElement<ISplitterPanelProps>;

/** Etkileşim anında ölçülen durum; sürükleme boyunca başlangıçtaki hali kullanılır. */
interface ISnapshot {
  panels: SplitterPanelState[];
  /** Pikselle ölçülen, yani alan değişince ölçüsünü koruyan paneller. */
  absolute: boolean[];
  metrics?: SplitterMetrics;
}

interface IDrag extends ISnapshot {
  handle: number;
  pointerId: number;
  start: number;
  direction: 1 | -1;
  sizes: number[];
  moved: boolean;
}

const SHIFT_MULTIPLIER = 10;

// Koşullu render edilen (false, null) çocuklar atlanır, Fragment'lar açılır. Anahtarlar konuma bağlı olduğu için
// bir panel gizlenip gösterildiğinde diğerlerinin ölçüsü karışmaz.
const collectPanels = (children: React.ReactNode, prefix = ""): PanelElement[] =>
  React.Children.toArray(children).flatMap((child) => {
    if (!React.isValidElement<ISplitterPanelProps>(child)) return [];

    const key = `${prefix}${child.key}`;
    if (child.type === React.Fragment) return collectPanels(child.props.children, key);

    return child.type === Panel ? React.cloneElement(child, { key }) : <Panel key={key}>{child}</Panel>;
  });

const SplitterBase: React.FC<IProps> = ({
  children,
  variant = "outlined",
  color = "primary",
  border = { radius: "8" },
  orientation = "horizontal",
  disabled = false,
  sizes,
  onResizeStart,
  onResize,
  onResizeEnd,
  config,
  className,
  style,
  ...attributes
}) => {
  // refs
  const _root = useRef<HTMLDivElement>(null);
  const _drag = useRef<IDrag | null>(null);
  // Daraltılan panelin açılınca döneceği ölçü
  const _expanded = useRef(new Map<React.Key, SplitterSize>());
  const _splitterClassName: string[] = [
    "har-splitter",
    ...Utils.GetClassName(variant, undefined, color, border, undefined, undefined, undefined),
    `is-${orientation}`,
  ];

  // states
  const [uncontrolled, setUncontrolled] = useState<ReadonlyMap<React.Key, SplitterSize>>(new Map());
  const [metrics, setMetrics] = useState<SplitterMetrics | undefined>(undefined);
  const [activeHandle, setActiveHandle] = useState<number | null>(null);

  // hooks
  const { t } = useTranslation<ISplitterLocale>(String(config?.locale ?? "tr"), {
    tr: { ...SplitterTR },
    en: { ...SplitterEN },
  });
  const id = useId();

  // variables
  const horizontal = orientation === "horizontal";
  const elements = collectPanels(children);
  const keys = elements.map((element) => String(element.key));
  const configs = elements.map((element) => element.props.config ?? {});
  const defaults = configs.map((panel) => panel.defaultSize);
  const values = keys.map((key, index) => (sizes ? sizes[index] : uncontrolled.get(key)) ?? defaults[index]);
  const panels = resolvePanels(configs, values, metrics);
  const collapsed = panels.map((panel) => panel.collapsed);
  // Daraltılmış panelin birimi `collapsedSize` değerinden değil, açık halinden okunur
  const getAbsolute = (states: SplitterPanelState[]) =>
    states.map((panel, index) =>
      isAbsolute(panel.collapsed ? (_expanded.current.get(keys[index]) ?? defaults[index]) : values[index]),
    );
  const absolute = getAbsolute(panels);
  // Yalnız yüzde kullanılıyorsa ölçüm gerekmez, kapsayıcı değişince yeniden render edilmez
  const needsMetrics = [...values, ...configs.flatMap((panel) => [panel.minSize, panel.maxSize, panel.collapsedSize])].some(
    isAbsolute,
  );
  const hasAuto = values.some((value) => value === undefined);
  if (activeHandle !== null) _splitterClassName.push("is-dragging");
  if (disabled) _splitterClassName.push("is-disabled");
  if (className) _splitterClassName.push(className);

  // methods
  const measure = (): SplitterMetrics | undefined => {
    const root = _root.current;
    if (!root) return undefined;

    const available = Array.from(root.children)
      .filter((element) => element.classList.contains("panel"))
      .reduce((total, element) => {
        const rect = element.getBoundingClientRect();
        return total + (horizontal ? rect.width : rect.height);
      }, 0);
    // Gizli bir kapsayıcıda (ör. kapalı sekme) ölçü yoktur
    if (available <= 0) return undefined;

    return {
      available: Math.round(available * 100) / 100,
      rem: parseFloat(getComputedStyle(document.documentElement).fontSize) || 16,
      vw: window.innerWidth,
      vh: window.innerHeight,
    };
  };

  const takeSnapshot = (): ISnapshot => {
    const measured = measure();
    const states = resolvePanels(configs, values, measured);
    return { panels: states, absolute: getAbsolute(states), metrics: measured };
  };

  const toValues = (next: number[], snapshot: ISnapshot): SplitterSize[] =>
    next.map((size, index) =>
      isCollapsedAt(snapshot.panels[index], size)
        ? (configs[index].collapsedSize ?? 0)
        : toSize(size, snapshot.absolute[index], snapshot.metrics),
    );

  const commit = (previous: number[], next: number[], snapshot: ISnapshot) => {
    const nextValues = toValues(next, snapshot);
    const changes = snapshot.panels.flatMap((panel, index) => {
      const before = isCollapsedAt(panel, previous[index]);
      const after = isCollapsedAt(panel, next[index]);
      if (after && !panel.collapsed)
        _expanded.current.set(keys[index], toSize(panel.size, snapshot.absolute[index], snapshot.metrics));
      return before === after ? [] : [{ index, collapsed: after }];
    });

    if (!sizes) {
      setUncontrolled((stored) => {
        const merged = new Map(stored);
        nextValues.forEach((value, index) => merged.set(keys[index], value));
        return merged;
      });
    }
    onResize?.(nextValues);
    changes.forEach((change) => elements[change.index].props.onCollapse?.(change.collapsed));
  };

  /** Sürükleme dışındaki değişiklikler tek adımda başlar ve biter. */
  const applyOnce = (snapshot: ISnapshot, next: number[]) => {
    const current = snapshot.panels.map((panel) => panel.size);
    if (next.every((size, index) => isSameSize(size, current[index]))) return;

    onResizeStart?.(toValues(current, snapshot));
    commit(current, next, snapshot);
    onResizeEnd?.(toValues(next, snapshot));
  };

  const handleCollapse = (index: number) => {
    const snapshot = takeSnapshot();
    const panel = snapshot.panels[index];
    if (!panel?.collapsible || panel.collapsed) return;

    applyOnce(snapshot, setPanelSize(snapshot.panels, index, panel.collapsedSize));
  };

  const handleExpand = (index: number) => {
    const snapshot = takeSnapshot();
    const panel = snapshot.panels[index];
    if (!panel?.collapsed) return;

    const previous = toPercent(_expanded.current.get(keys[index]) ?? defaults[index], snapshot.metrics);
    const target =
      previous !== undefined && !isCollapsedAt(panel, previous) ? previous : 100 / Math.max(1, snapshot.panels.length);
    applyOnce(
      snapshot,
      setPanelSize(snapshot.panels, index, Math.min(panel.max, Math.max(panel.min, target))),
    );
  };

  const handleToggle = (index: number) => {
    if (collapsed[index]) handleExpand(index);
    else handleCollapse(index);
  };

  const handleReset = () => {
    const snapshot = takeSnapshot();
    const target = resolvePanels(configs, defaults, snapshot.metrics);

    _expanded.current.clear();
    applyOnce(
      { ...snapshot, absolute: defaults.map(isAbsolute) },
      target.map((panel) => panel.size),
    );
  };

  const isHandleDisabled = (handle: number) => disabled || panels[handle].locked || panels[handle + 1].locked;

  const getDirection = (): 1 | -1 =>
    horizontal && _root.current && getComputedStyle(_root.current).direction === "rtl" ? -1 : 1;

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>, handle: number) => {
    if (event.button !== 0 || _drag.current || isHandleDisabled(handle)) return;

    const snapshot = takeSnapshot();
    if (!snapshot.metrics) return;

    // İşaretçi tutamağın ya da bir iframe'in üstüne geçse de olaylar buraya gelmeye devam eder
    event.currentTarget.setPointerCapture(event.pointerId);
    _drag.current = {
      ...snapshot,
      handle,
      pointerId: event.pointerId,
      start: horizontal ? event.clientX : event.clientY,
      direction: getDirection(),
      sizes: snapshot.panels.map((panel) => panel.size),
      moved: false,
    };
    setActiveHandle(handle);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = _drag.current;
    // Sürüklerken panel eklenir ya da kaldırılırsa başlangıç ölçüleri geçersiz kalır
    if (!drag?.metrics || drag.pointerId !== event.pointerId || drag.panels.length !== panels.length) return;

    const distance = ((horizontal ? event.clientX : event.clientY) - drag.start) * drag.direction;
    const next = moveHandle(drag.panels, drag.handle, (distance / drag.metrics.available) * 100, true);
    if (next.every((size, index) => isSameSize(size, drag.sizes[index]))) return;

    if (!drag.moved) onResizeStart?.(toValues(drag.sizes, drag));
    commit(drag.sizes, next, drag);
    drag.sizes = next;
    drag.moved = true;
  };

  const handlePointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = _drag.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    _drag.current = null;
    setActiveHandle(null);
    if (drag.moved && drag.panels.length === panels.length) onResizeEnd?.(toValues(drag.sizes, drag));
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>, handle: number) => {
    if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return;
    if (_drag.current || isHandleDisabled(handle)) return;

    const snapshot = takeSnapshot();
    const range = getHandleRange(snapshot.panels, handle);
    const { size } = snapshot.panels[handle];
    const step =
      (toPercent(config?.keyboardStep ?? 1, snapshot.metrics) ?? 1) * (event.shiftKey ? SHIFT_MULTIPLIER : 1);

    switch (event.key) {
      case horizontal ? "ArrowLeft" : "ArrowUp":
        applyOnce(snapshot, moveHandle(snapshot.panels, handle, -step * getDirection(), false));
        break;
      case horizontal ? "ArrowRight" : "ArrowDown":
        applyOnce(snapshot, moveHandle(snapshot.panels, handle, step * getDirection(), false));
        break;
      case "Home":
        applyOnce(snapshot, moveHandle(snapshot.panels, handle, range.min - size, true));
        break;
      case "End":
        applyOnce(snapshot, moveHandle(snapshot.panels, handle, range.max - size, false));
        break;
      case "Enter":
        if (panels[handle].collapsible) handleToggle(handle);
        else if (panels[handle + 1].collapsible) handleToggle(handle + 1);
        else return;
        break;
      default:
        return;
    }

    event.preventDefault();
  };

  const getHandleLabel = (handle: number) => {
    const label = config?.texts?.handle;
    if (typeof label === "function") return label(handle);
    return label ?? t("Splitter.Handle", handle + 1);
  };

  const getPanelFlex = (index: number): string => {
    const value = values[index];
    // Ölçümden önce (SSR) sabit birimler doğrudan CSS'e yazılır ki ilk görünüm kaymasın
    if (needsMetrics && !metrics) {
      if (value === undefined) return "1 1 0%";
      if (isAbsolute(value)) return `0 1 ${value}`;
      if (hasAuto) return `0 1 ${toPercent(value)}%`;
    }
    return `${panels[index].size} 1 0%`;
  };

  // useEffects
  // Sabit birimli ölçüler kullanılabilir alana göre yüzdeye çevrilir; ekrana çizilmeden önce ölçülür
  useLayoutEffect(() => {
    if (!needsMetrics || !_root.current) return;

    const update = () => {
      const next = measure();
      if (!next) return;
      setMetrics((previous) =>
        previous &&
        previous.available === next.available &&
        previous.rem === next.rem &&
        previous.vw === next.vw &&
        previous.vh === next.vh
          ? previous
          : next,
      );
    };

    update();
    if (typeof ResizeObserver === "undefined") return;

    // flushSync: kapsayıcı büyürken sabit panelin bir kare geriden gelip titremesini önler
    const observer = new ResizeObserver(() => flushSync(update));
    observer.observe(_root.current);
    return () => observer.disconnect();
    // measure her render'da yenilenir ama yalnız yöne ve DOM'daki panellere bakar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [needsMetrics, horizontal, elements.length]);

  // Sürüklenen tutamak DOM'dan kalkarsa bırakma olayı gelmez; sürükleme burada sonlanır
  useEffect(() => {
    _drag.current = null;
    setActiveHandle(null);
  }, [elements.length]);

  return (
    <SplitterContext.Provider
      value={{
        sizes: panels.map((panel, index) =>
          panel.collapsed ? (configs[index].collapsedSize ?? 0) : toSize(panel.size, absolute[index], metrics),
        ),
        collapsed,
        collapse: handleCollapse,
        expand: handleExpand,
        toggle: handleToggle,
        reset: handleReset,
      }}
    >
      <div {...attributes} ref={_root} className={_splitterClassName.join(" ")} style={style}>
        {elements.map((element, index) => {
          const panel = panels[index];
          const panelId = element.props.id ?? `${id}-panel-${index}`;
          const _panelClassName = [
            element.props.className,
            panel.collapsed ? "is-collapsed" : undefined,
            panel.size <= 0 ? "is-hidden" : undefined,
          ].filter(Boolean);
          const range = index < elements.length - 1 ? getHandleRange(panels, index) : undefined;

          return (
            <React.Fragment key={element.key}>
              {React.cloneElement(element, {
                id: panelId,
                className: _panelClassName.join(" "),
                style: { ...element.props.style, flex: getPanelFlex(index) },
              })}
              {range ? (
                <Handle
                  config={config?.handle}
                  active={activeHandle === index}
                  disabled={isHandleDisabled(index)}
                  aria-label={getHandleLabel(index)}
                  aria-controls={panelId}
                  aria-orientation={horizontal ? "vertical" : "horizontal"}
                  aria-valuenow={Math.round(panel.size)}
                  aria-valuemin={Math.round(range.min)}
                  aria-valuemax={Math.round(range.max)}
                  onPointerDown={(event) => handlePointerDown(event, index)}
                  onPointerMove={handlePointerMove}
                  onLostPointerCapture={handlePointerEnd}
                  onKeyDown={(event) => handleKeyDown(event, index)}
                  onDoubleClick={
                    config?.resetOnDoubleClick && !isHandleDisabled(index) ? () => handleReset() : undefined
                  }
                />
              ) : null}
            </React.Fragment>
          );
        })}
      </div>
    </SplitterContext.Provider>
  );
};

type SplitterComponent = typeof SplitterBase & { Panel: typeof Panel };

const Splitter = SplitterBase as SplitterComponent;
Splitter.Panel = Panel;

Splitter.displayName = "Splitter";
export { useSplitter };
export default Splitter;
