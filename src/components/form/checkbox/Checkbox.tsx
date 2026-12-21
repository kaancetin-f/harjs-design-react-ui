"use client";

import Utils from "../../../libs/infrastructure/shared/Utils";
import React, { forwardRef, useEffect, useId, useImperativeHandle, useRef } from "react";
import "../../../assets/css/components/form/checkbox/styles.css";
import Props from "./Props";

const Checkbox = forwardRef<HTMLInputElement, Props>(
  (
    {
      label,
      description,
      variant = "filled",
      color = "primary",
      border = { radius: "4" },
      size = "sm",
      upperCase,
      validation,
      indeterminate,
      ...attributes
    },
    ref,
  ) => {
    // refs
    const _checkbox = useRef<HTMLInputElement>(null);
    const _checkboxClassName: string[] = ["har-checkbox"];
    const _innerRef = useRef<HTMLInputElement>(null);

    // variables
    _checkboxClassName.push(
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
    if (attributes.disabled) _checkboxClassName.push("disabled");

    // hooks
    const descriptionId = useId();
    // Dışarıdan gelen ref'i _innerRef'e bağla.
    useImperativeHandle(ref, () => _innerRef.current as HTMLInputElement);

    // variables
    const describedBy =
      [attributes["aria-describedby"], description ? descriptionId : undefined].filter(Boolean).join(" ") ||
      undefined;

    // useEffects
    // indeterminate yalnızca DOM property'si olarak ayarlanabilir; checked ile aynı anda etkin olmaz.
    useEffect(() => {
      if (_innerRef.current) _innerRef.current.indeterminate = !!indeterminate && !attributes.checked;
    }, [indeterminate, attributes.checked]);

    return (
      <div className="har-checkbox-wrapper">
        <label>
          <input
            ref={_innerRef}
            type={"checkbox"}
            {...attributes}
            aria-describedby={describedBy}
            size={0}
            onChange={(event) => {
              (() => attributes.onChange && attributes.onChange(event))();
            }}
          />

          <span>
            <span ref={_checkbox} className={_checkboxClassName.join(" ")}></span>

            {label && <span className="label">{upperCase ? label.toUpperCase() : label}</span>}
          </span>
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

Checkbox.displayName = "Checkbox";
export default Checkbox;
