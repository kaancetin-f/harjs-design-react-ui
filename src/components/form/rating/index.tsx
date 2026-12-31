"use client";

import React, { useId, useRef, useState } from "react";
import type IProps from "./IProps";
import "../../../assets/css/components/form/rating/styles.css";
import { clampRating, getCount, getItemFill, getItemValues, getNextRating } from "./helpers";
import { Icon } from "../../icons";
import Utils from "../../../libs/infrastructure/shared/Utils";
import useTranslation from "../../../libs/core/application/hooks/useTranslation";
import IRatingLocale from "../../../libs/core/application/locales/rating/IRatingLocale";
import RatingTR from "../../../libs/core/application/locales/rating/tr";
import RatingEN from "../../../libs/core/application/locales/rating/en";

const Rating: React.FC<IProps> = ({
  value,
  defaultValue = 0,
  onChange,
  onHoverChange,
  label,
  description,
  color = "primary",
  size = "md",
  disabled = false,
  readOnly = false,
  required = false,
  name,
  validation,
  config,
  className,
  style,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  ...attributes
}) => {
  // refs
  const _inputs = useRef(new Map<number, HTMLInputElement>());
  // Fare gelir gelmez tıklanırsa state henüz güncellenmemiştir; son önizleme buradan okunur
  const _hovered = useRef<number | null>(null);
  const _ratingClassName: string[] = [
    "har-rating",
    ...Utils.GetClassName(undefined, undefined, validation?.text ? "red" : color, undefined, size),
  ];
  if (disabled) _ratingClassName.push("is-disabled");
  if (config?.icon !== undefined) _ratingClassName.push("has-custom-icon");
  if (className) _ratingClassName.push(className);

  // states
  const [uncontrolled, setUncontrolled] = useState<number>(defaultValue);
  const [hovered, setHovered] = useState<number | null>(null);

  // hooks
  const { t } = useTranslation<IRatingLocale>(String(config?.locale ?? "tr"), {
    tr: { ...RatingTR },
    en: { ...RatingEN },
  });
  const id = useId();

  // variables
  const count = getCount(config?.count);
  const half = config?.half ?? false;
  const clear = config?.clear ?? false;
  const interactive = !disabled && !readOnly;
  const current = clampRating(value ?? uncontrolled, count);
  const displayed = interactive && hovered !== null ? clampRating(hovered, count) : current;
  const items = Array.from({ length: count }, (_, index) => index + 1);
  const controlId = `${id}-control`;
  const labelId = `${id}-label`;
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  const labelledBy = ariaLabelledBy ?? (label && !ariaLabel ? labelId : undefined);
  const describedBy =
    [ariaDescribedBy, description ? descriptionId : undefined, validation?.text ? errorId : undefined]
      .filter(Boolean)
      .join(" ") || undefined;

  // methods
  const getValueText = (rating: number) =>
    config?.texts?.value?.(rating, count) ??
    t("Rating.Value", rating.toLocaleString(config?.locale ?? "tr", { maximumFractionDigits: 2 }), count);

  const renderIcon = (item: number) => {
    const icon = config?.icon;
    if (icon === undefined) return <Icon icon="Star-Fill" />;
    return typeof icon === "function" ? icon(item) : icon;
  };

  const handleHover = (next: number | null) => {
    if (next === _hovered.current) return;
    _hovered.current = next;
    setHovered(next);
    onHoverChange?.(next);
  };

  const handleSelect = (next: number) => {
    if (next === current) return;
    if (value === undefined) setUncontrolled(next);
    onChange?.(next);
  };

  // Seçili radio'ya tıklamak change üretmez; temizleme bu yüzden click ile yakalanır.
  const handleClick = (option: number) => {
    if (!clear || option !== current) return;
    // Fare hâlâ üstündeyken önizleme, temizlenen puanı dolu göstermesin
    handleHover(null);
    handleSelect(0);
  };

  // Native radio okları sondan başa sarar ve tarayıcıya göre değişir; puanda sınırda durması gerekir.
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const next = getNextRating(current, event.key, { count, half, clear, rtl });
    if (next === undefined) return;

    event.preventDefault();
    handleHover(null);
    handleSelect(next);
    // 0 değerinin radio'su yoktur, odak ilk seçenekte kalır
    _inputs.current.get(next || getItemValues(1, half)[0])?.focus();
  };

  const renderItem = (item: number) => {
    const fill = getItemFill(item, displayed, config?.highlight ?? "fill");
    const _itemClassName: string[] = ["item"];
    if (half) _itemClassName.push("is-half");

    return (
      <span key={item} className={_itemClassName.join(" ")}>
        {fill < 100 ? (
          <span className="shape" aria-hidden="true">
            {renderIcon(item)}
          </span>
        ) : null}
        {fill > 0 ? (
          <span
            className={fill < 100 ? "shape is-filled is-partial" : "shape is-filled"}
            aria-hidden="true"
            style={fill < 100 ? ({ "--_rating-fill": `${fill}%` } as React.CSSProperties) : undefined}
          >
            {renderIcon(item)}
          </span>
        ) : null}
        {readOnly
          ? null
          : getItemValues(item, half).map((option) => (
              <input
                key={option}
                ref={(element) => {
                  if (element) _inputs.current.set(option, element);
                  else _inputs.current.delete(option);
                }}
                type="radio"
                name={name ?? id}
                value={option}
                checked={option === current}
                disabled={disabled}
                required={required}
                aria-label={getValueText(option)}
                onChange={() => handleSelect(option)}
                onClick={() => handleClick(option)}
                onKeyDown={handleKeyDown}
                // Dokunmada önizleme parmak kalkınca takılı kalır; yalnız fare ve kalemde gösterilir
                onPointerEnter={(event) => {
                  if (event.pointerType !== "touch") handleHover(option);
                }}
              />
            ))}
      </span>
    );
  };

  return (
    <div {...attributes} className={_ratingClassName.join(" ")} style={style}>
      {label ? (
        <span id={labelId} className="label">
          {label}
        </span>
      ) : null}

      {readOnly ? (
        <div
          id={controlId}
          className="control"
          role="img"
          aria-label={ariaLabel ? `${ariaLabel}: ${getValueText(current)}` : getValueText(current)}
          aria-labelledby={labelledBy ? `${labelledBy} ${controlId}` : undefined}
          aria-describedby={describedBy}
        >
          {items.map(renderItem)}
        </div>
      ) : (
        <div
          id={controlId}
          className="control"
          role="radiogroup"
          aria-label={ariaLabel ?? (labelledBy ? undefined : t("Rating.Label"))}
          aria-labelledby={labelledBy}
          aria-describedby={describedBy}
          aria-required={required || undefined}
          aria-invalid={validation?.text ? true : undefined}
          aria-disabled={disabled || undefined}
          onPointerLeave={() => handleHover(null)}
        >
          {items.map(renderItem)}
        </div>
      )}

      {/* Salt okunur native alanlar gibi değeri formla birlikte gönderilir */}
      {readOnly && name ? <input type="hidden" name={name} value={current} disabled={disabled} /> : null}

      {description ? (
        <span id={descriptionId} className="description">
          {description}
        </span>
      ) : null}

      {validation?.text ? (
        <div id={errorId} className="har-validation-text">
          {validation.text}
        </div>
      ) : null}
    </div>
  );
};

Rating.displayName = "Rating";
export default Rating;
