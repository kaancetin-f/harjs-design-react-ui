"use client";

import React, { useId, useRef, useState } from "react";
import type Props from "./Props";
import "../../../assets/css/components/form/slider/styles.css";
import Thumb from "./Thumb";
import {
  findThumb,
  fromPercent,
  getKeyTarget,
  getRange,
  moveThumb,
  normalizeValues,
  pickStacked,
  resolveScale,
  toPercent,
} from "./helpers";
import type { SliderCollision } from "./helpers";
import Utils from "../../../libs/infrastructure/shared/Utils";
import useTranslation from "../../../libs/core/application/hooks/useTranslation";
import ISliderLocale from "../../../libs/core/application/locales/slider/ISliderLocale";
import SliderTR from "../../../libs/core/application/locales/slider/tr";
import SliderEN from "../../../libs/core/application/locales/slider/en";

interface IDrag {
  pointerId: number;
  index: number;
  /** İşaretçinin tuttuğu nokta ile tutamağın merkezi arasındaki fark (yüzde). */
  offset: number;
  values: number[];
  moved: boolean;
}

const Slider: React.FC<Props> = ({
  multiple,
  value,
  defaultValue,
  onChange,
  onChangeEnd,
  label,
  variant = "outlined",
  color = "primary",
  border = { radius: "full" },
  size = "md",
  orientation = "horizontal",
  disabled = false,
  readOnly = false,
  validation,
  name,
  config,
  className,
  style,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  "aria-describedby": ariaDescribedby,
  ...attributes
}) => {
  // refs
  const _rail = useRef<HTMLDivElement>(null);
  const _thumbs = useRef<(HTMLDivElement | null)[]>([]);
  const _drag = useRef<IDrag | null>(null);
  const _sliderClassName: string[] = [
    "har-slider",
    ...Utils.GetClassName(variant, undefined, validation?.text ? "red" : color, border, size, undefined, undefined),
    `is-${orientation}`,
    `is-${config?.thumb?.alignment ?? "contain"}`,
  ];

  // states
  const [uncontrolled, setUncontrolled] = useState<number | number[] | undefined>(defaultValue);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  // hooks
  const { t } = useTranslation<ISliderLocale>(String(config?.locale ?? "tr"), {
    tr: { ...SliderTR },
    en: { ...SliderEN },
  });
  const id = useId();

  // variables
  const horizontal = orientation === "horizontal";
  const interactive = !disabled && !readOnly;
  const scale = resolveScale(config?.min, config?.max, config?.step);
  const thumb = config?.thumb;
  const gap = Math.max(0, thumb?.minSteps ?? 0) * scale.step;
  const current = value ?? uncontrolled ?? (multiple ? [scale.min, scale.max] : scale.min);
  const values = normalizeValues(Array.isArray(current) ? current : [current], scale);
  const range = getRange(values, config?.origin ?? "start", scale);
  const marks = (config?.marks ?? [])
    .map((mark) => (typeof mark === "number" ? { value: mark, label: undefined } : mark))
    .filter((mark) => mark.value >= scale.min && mark.value <= scale.max);
  const hasLabels = marks.some((mark) => mark.label !== undefined);
  const labelId = `${id}-label`;
  const validationId = `${id}-validation`;
  const labelledBy = ariaLabelledby ?? (label ? labelId : undefined);
  const describedBy =
    [ariaDescribedby, validation?.text ? validationId : undefined].filter(Boolean).join(" ") || undefined;
  // Birden fazla tutamak tek bir alanın parçalarıdır; grup adı köke, tutamağın kendi adı tutamağa yazılır
  const groupAttributes = multiple
    ? { role: "group", "aria-label": ariaLabel, "aria-labelledby": labelledBy }
    : undefined;
  if (disabled) _sliderClassName.push("is-disabled");
  if (readOnly) _sliderClassName.push("is-readonly");
  if (activeIndex !== null) _sliderClassName.push("is-dragging");
  if (className) _sliderClassName.push(className);

  // methods
  const format = (item: number) =>
    config?.format?.(item) ?? new Intl.NumberFormat(config?.locale ?? "tr", { maximumFractionDigits: 20 }).format(item);

  const isSame = (first: number[], second: number[]) => first.every((item, index) => item === second[index]);

  const emitChange = (next: number[]) => {
    if (value === undefined) setUncontrolled(multiple ? next : next[0]);
    if (multiple) onChange?.(next);
    else onChange?.(next[0]);
  };

  const emitChangeEnd = (next: number[]) => {
    if (multiple) onChangeEnd?.(next);
    else onChangeEnd?.(next[0]);
  };

  const move = (from: number[], index: number, target: number, collision: SliderCollision) =>
    moveThumb(from, index, target, { ...scale, gap, collision });

  const isRtl = () => horizontal && !!_rail.current && getComputedStyle(_rail.current).direction === "rtl";

  /** İşaretçinin ray üzerindeki yeri (yüzde); ray gizliyse ölçü yoktur. */
  const getPointerPercent = (event: React.PointerEvent): number | undefined => {
    const rect = _rail.current?.getBoundingClientRect();
    if (!rect || (horizontal ? rect.width : rect.height) <= 0) return undefined;
    if (!horizontal) return ((rect.bottom - event.clientY) / rect.height) * 100;

    const percent = ((event.clientX - rect.left) / rect.width) * 100;
    return isRtl() ? 100 - percent : percent;
  };

  const dragTo = (drag: IDrag, percent: number) => {
    const target = fromPercent(percent - drag.offset, scale);
    const index = drag.moved ? drag.index : pickStacked(drag.values, drag.index, target);
    const next = move(drag.values, index, target, thumb?.collision ?? "none");
    if (isSame(next.values, drag.values)) return;

    // Yer değiştiren ya da yığından seçilen tutamak odağı da alır; klavye aynı tutamaktan devam eder
    if (next.index !== drag.index) {
      _thumbs.current[next.index]?.focus({ preventScroll: true });
      setActiveIndex(next.index);
    }
    drag.index = next.index;
    drag.values = next.values;
    drag.moved = true;
    emitChange(next.values);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || _drag.current || !interactive || values.length === 0) return;

    const percent = getPointerPercent(event);
    if (percent === undefined) return;

    const grabbed = _thumbs.current.findIndex((element) => element?.contains(event.target as Node));
    const index = grabbed >= 0 ? grabbed : findThumb(values, fromPercent(percent, scale));
    // İşaretçi rayın dışına çıksa da olaylar buraya gelmeye devam eder
    event.currentTarget.setPointerCapture(event.pointerId);
    _thumbs.current[index]?.focus({ preventScroll: true });
    _drag.current = {
      pointerId: event.pointerId,
      index,
      offset: grabbed >= 0 ? percent - toPercent(values[index], scale) : 0,
      values,
      moved: false,
    };
    setActiveIndex(index);
    if (grabbed < 0) dragTo(_drag.current, percent);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = _drag.current;
    // Sürüklerken değer sayısı değişirse ya da slider kapatılırsa başlangıç durumu geçersiz kalır
    if (!drag || drag.pointerId !== event.pointerId || !interactive || drag.values.length !== values.length) return;

    const percent = getPointerPercent(event);
    if (percent !== undefined) dragTo(drag, percent);
  };

  const handlePointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = _drag.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    _drag.current = null;
    setActiveIndex(null);
    if (drag.moved) emitChangeEnd(drag.values);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>, index: number) => {
    if (event.altKey || event.ctrlKey || event.metaKey || _drag.current || !interactive) return;

    const target = getKeyTarget(event.key, event.shiftKey, values[index], scale, {
      largeStep: config?.largeStep,
      rtl: isRtl(),
    });
    if (target === undefined) return;

    event.preventDefault();
    setFocusedIndex(index);
    const next = move(values, index, target, "none").values;
    if (isSame(next, values)) return;

    emitChange(next);
    emitChangeEnd(next);
  };

  const handleFocus = (event: React.FocusEvent<HTMLDivElement>, index: number) => {
    // Fareyle gelen odakta değer balonu bırakınca açık kalmasın
    if (event.currentTarget.matches(":focus-visible")) setFocusedIndex(index);
  };

  const getOffset = (start: number): React.CSSProperties =>
    horizontal ? { insetInlineStart: `${start}%` } : { insetBlockEnd: `${start}%` };

  const getThumbText = (index: number): string => {
    const text = config?.texts?.thumb;
    if (typeof text === "function") return text(index);
    if (text) return text;
    if (values.length === 1) return t("Slider.Value");
    if (values.length === 2) return t(index === 0 ? "Slider.Minimum" : "Slider.Maximum");
    return t("Slider.Thumb", index + 1);
  };

  const getThumbName = (index: number): React.AriaAttributes => {
    const own = `${id}-thumb-${index}`;
    if (multiple) return { "aria-label": getThumbText(index), "aria-labelledby": labelledBy && `${labelledBy} ${own}` };
    if (labelledBy) return { "aria-labelledby": labelledBy };
    return { "aria-label": ariaLabel ?? getThumbText(index) };
  };

  return (
    <div {...attributes} {...groupAttributes} className={_sliderClassName.join(" ")} style={style}>
      {label || config?.showValue ? (
        <div className="header">
          {label ? (
            <span id={labelId} className="label" onClick={() => _thumbs.current[0]?.focus()}>
              {label}
            </span>
          ) : null}
          {config?.showValue ? (
            <span className="value" aria-hidden="true">
              {values.map(format).join(" – ")}
            </span>
          ) : null}
        </div>
      ) : null}

      <div className="body">
        <div
          className="control"
          // Raya basmak odağı tutamaktan almasın
          onMouseDown={(event) => event.preventDefault()}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onLostPointerCapture={handlePointerEnd}
        >
          <div className="track" />
          <div ref={_rail} className="rail">
            <div
              className={["range", range.start === 0 ? "at-start" : undefined, range.end === 100 ? "at-end" : undefined]
                .filter(Boolean)
                .join(" ")}
              style={
                horizontal
                  ? { insetInlineStart: `${range.start}%`, insetInlineEnd: `${100 - range.end}%` }
                  : { insetBlockEnd: `${range.start}%`, insetBlockStart: `${100 - range.end}%` }
              }
            />
            {marks.map((mark) => {
              const percent = toPercent(mark.value, scale);
              const filled = percent >= range.start && percent <= range.end;
              return (
                <span
                  key={mark.value}
                  className={filled ? "mark is-filled" : "mark"}
                  style={getOffset(percent)}
                  aria-hidden="true"
                />
              );
            })}
            {values.map((item, index) => (
              <Thumb
                // Tutamağın kimliği sırasıdır; değer sürüklerken değişir
                key={index}
                ref={(element) => {
                  _thumbs.current[index] = element;
                }}
                id={`${id}-thumb-${index}`}
                active={activeIndex === index}
                icon={typeof thumb?.icon === "function" ? thumb.icon(index) : thumb?.icon}
                tooltip={
                  thumb?.tooltip
                    ? {
                        text: format(item),
                        open: activeIndex === null ? focusedIndex === index : activeIndex === index,
                        side: horizontal ? "top" : "right",
                      }
                    : undefined
                }
                style={getOffset(toPercent(item, scale))}
                tabIndex={disabled ? undefined : 0}
                {...getThumbName(index)}
                aria-describedby={describedBy}
                aria-orientation={orientation}
                aria-valuenow={item}
                aria-valuetext={format(item)}
                aria-valuemin={index > 0 ? values[index - 1] : scale.min}
                aria-valuemax={index < values.length - 1 ? values[index + 1] : scale.max}
                aria-disabled={disabled || undefined}
                aria-readonly={readOnly || undefined}
                aria-invalid={validation?.text ? true : undefined}
                onKeyDown={(event) => handleKeyDown(event, index)}
                onFocus={(event) => handleFocus(event, index)}
                onBlur={() => setFocusedIndex(null)}
              />
            ))}
          </div>
        </div>

        {hasLabels ? (
          <div className="marks" aria-hidden="true">
            <div className="labels">
              {marks.map((mark) =>
                mark.label !== undefined ? (
                  <span key={mark.value} className="mark-label" style={getOffset(toPercent(mark.value, scale))}>
                    <span>{mark.label}</span>
                  </span>
                ) : null,
              )}
            </div>
          </div>
        ) : null}
      </div>

      {name && !disabled
        ? values.map((item, index) => <input key={index} type="hidden" name={name} value={item} />)
        : null}

      {validation?.text ? (
        <div id={validationId} className="har-validation-text">
          {validation.text}
        </div>
      ) : null}
    </div>
  );
};

Slider.displayName = "Slider";
export default Slider;
