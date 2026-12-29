import type { TooltipBox, TooltipDirection } from "../tooltip/position";
import type { IToggleTipConfig } from "./IProps";

export const TOGGLE_TIP_GAP = 8;
/** Okun panel köşesine en fazla ne kadar yaklaşabileceği; köşe yuvarlağına taşmasını önler. */
export const ARROW_INSET = 12;

export const getSettings = (config?: IToggleTipConfig) => ({
  direction: config?.direction ?? "top",
  arrow: config?.arrow ?? false,
  gap: Number.isFinite(config?.gap) ? Math.max(0, config?.gap as number) : TOGGLE_TIP_GAP,
  closeOnEscape: config?.close?.escape ?? true,
  closeOnOutside: config?.close?.outside ?? true,
  autoFocus: config?.focus?.auto ?? true,
  restoreFocus: config?.focus?.restore ?? true,
});

/** Panel ekran kenarında kaydığında da tetikleyicinin ortasını gösteren ok konumu (panelin sol/üst kenarından px). */
export const getArrowOffset = ({
  triggerRect,
  panelRect,
  direction,
  inset = ARROW_INSET,
}: {
  triggerRect: Pick<TooltipBox, "top" | "left" | "width" | "height">;
  panelRect: Pick<TooltipBox, "top" | "left" | "width" | "height">;
  direction: TooltipDirection;
  inset?: number;
}): number => {
  const vertical = direction === "top" || direction === "bottom";
  const size = vertical ? panelRect.width : panelRect.height;
  const center = vertical
    ? triggerRect.left + triggerRect.width / 2 - panelRect.left
    : triggerRect.top + triggerRect.height / 2 - panelRect.top;

  // Panel iki kenar payından küçükse ok ortada kalır
  if (size <= inset * 2) return size / 2;
  return Math.min(Math.max(center, inset), size - inset);
};
