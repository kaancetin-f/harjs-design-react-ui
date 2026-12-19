"use client";

import React, { useId, useRef, useState } from "react";
import IProps from "./IProps";
import "../../../assets/css/components/form/segmented-control/styles.css";
import { indicatorPosition, nextEnabledIndex } from "./helpers";

const SegmentedControl: React.FC<IProps> = ({
  options,
  value,
  defaultValue,
  onChange,
  size = "md",
  name,
  disabled,
  className,
  style,
  ...attributes
}) => {
  // refs
  const _inputs = useRef<(HTMLInputElement | null)[]>([]);
  const _segmentedControlClassName: string[] = ["har-segmented-control", `size-${size}`];
  if (disabled) _segmentedControlClassName.push("is-disabled");
  if (className) _segmentedControlClassName.push(className);

  // states
  const [uncontrolled, setUncontrolled] = useState<string | undefined>(
    defaultValue ?? options.find((option) => !option.disabled)?.value,
  );

  // hooks
  const autoName = useId();

  // variables
  const current = value ?? uncontrolled;
  const selectedIndex = options.findIndex((option) => option.value === current);
  const disabledList = options.map((option) => Boolean(disabled || option.disabled));

  // methods
  const select = (index: number) => {
    const option = options[index];
    if (!option || disabledList[index]) return;
    if (value === undefined) setUncontrolled(option.value);
    onChange?.(option.value);
  };

  // Native radio okları her tarayıcıda aynı davranmıyor; Caner'in sırasına göre biz yönetiyoruz.
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (!["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next = nextEnabledIndex(index, disabledList, event.key);
    if (next < 0 || next === index) return;
    select(next);
    _inputs.current[next]?.focus();
  };

  return (
    <div {...attributes} role="radiogroup" className={_segmentedControlClassName.join(" ")} style={style}>
      {selectedIndex >= 0 ? (
        <span className="indicator" aria-hidden="true" style={indicatorPosition(selectedIndex, options.length)} />
      ) : null}
      {options.map((option, index) => {
        const checked = index === selectedIndex;
        const _optionClassName: string[] = ["option"];
        if (checked) _optionClassName.push("is-selected");
        if (disabledList[index]) _optionClassName.push("is-disabled");

        return (
          <label key={option.value} className={_optionClassName.join(" ")}>
            <input
              ref={(element) => {
                _inputs.current[index] = element;
              }}
              type="radio"
              name={name ?? autoName}
              value={option.value}
              checked={checked}
              disabled={disabledList[index]}
              aria-label={option["aria-label"]}
              tabIndex={checked || (selectedIndex < 0 && index === disabledList.indexOf(false)) ? 0 : -1}
              onChange={() => select(index)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            />
            <span className="content">
              {option.icon ? (
                <span className="icon" aria-hidden="true">
                  {option.icon}
                </span>
              ) : null}
              {option.label !== undefined ? <span className="text">{option.label}</span> : null}
            </span>
          </label>
        );
      })}
    </div>
  );
};

SegmentedControl.displayName = "SegmentedControl";
export default SegmentedControl;
