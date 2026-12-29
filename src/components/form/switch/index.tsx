"use client";

import React, { forwardRef, useId, useImperativeHandle, useRef, useState } from "react";
import IProps from "./IProps";
import "../../../assets/css/components/form/switch/styles.css";
import Utils from "../../../libs/infrastructure/shared/Utils";
import useValidationScroll from "../../../libs/core/application/hooks/useValidationScroll";

const Switch = forwardRef<HTMLInputElement, IProps>(
  (
    {
      label,
      description,
      variant = "filled",
      color = "primary",
      border = { radius: "full" },
      size,
      upperCase,
      validation,
      icon,
      ...attributes
    },
    ref,
  ) => {
    // refs
    const _switchInput = useRef<HTMLInputElement>(null);
    const _switch = useRef<HTMLSpanElement>(null);
    const _wrapper = useRef<HTMLDivElement>(null);
    const _inputClassName: string[] = [];
    const _switchClassName: string[] = ["har-switch"];

    // states
    const [internalChecked, setInternalChecked] = useState<boolean>(
      attributes.checked ?? attributes.defaultChecked ?? false,
    );

    // variables
    // checked prop geldiyse kontrollü çalış.
    const isControlled = attributes.checked !== undefined;
    const isChecked = isControlled ? (attributes.checked ?? false) : internalChecked;

    _inputClassName.push(isChecked ? "checked" : "unchecked");
    _switchClassName.push(
      ...Utils.GetClassName(
        variant,
        undefined,
        validation?.text ? "red" : color,
        border,
        size,
        undefined,
        attributes.className,
      ),
    );
    if (attributes.disabled) _switchClassName.push("disabled");
    if (icon?.checked || icon?.unchecked) _switchClassName.push("has-icon");

    // hooks
    const descriptionId = useId();
    useImperativeHandle(ref, () => _switchInput.current as HTMLInputElement);
    useValidationScroll(_wrapper, validation);

    // variables
    const describedBy =
      [attributes["aria-describedby"], description ? descriptionId : undefined].filter(Boolean).join(" ") ||
      undefined;

    return (
      <div ref={_wrapper} className="har-switch-wrapper">
        <label>
          <input
            ref={_switchInput}
            type={"checkbox"}
            {...attributes}
            aria-describedby={describedBy}
            className={_inputClassName.join(" ")}
            checked={isChecked}
            size={0}
            onChange={(event) => {
              event.stopPropagation();

              if (!isControlled) setInternalChecked(event.target.checked);

              attributes.onChange?.(event);
            }}
          />

          <span ref={_switch} className={_switchClassName.join(" ")}>
            {icon?.checked && (
              <span className="icon checked" aria-hidden>
                {icon.checked}
              </span>
            )}
            <span className={`handle ${border.radius ? `radius-${border.radius}` : "radius-full"}`}></span>
            {icon?.unchecked && (
              <span className="icon unchecked" aria-hidden>
                {icon.unchecked}
              </span>
            )}
          </span>

          {label && <span className="label">{upperCase ? label.toUpperCase() : label}</span>}
        </label>

        {description && (
          <span id={descriptionId} className="description">
            {description}
          </span>
        )}

        {validation?.text && <div className="har-validation-text">{validation.text}</div>}
      </div>
    );
  },
);

Switch.displayName = "Switch";
export default Switch;
