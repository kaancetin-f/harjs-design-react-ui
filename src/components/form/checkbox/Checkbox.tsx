"use client";

import React, { forwardRef, useEffect, useId, useImperativeHandle, useRef } from "react";
import Props from "./Props";
import "../../../assets/css/components/form/checkbox/styles.css";
import Utils from "../../../libs/infrastructure/shared/Utils";
import useValidationScroll from "../../../libs/core/application/hooks/useValidationScroll";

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
    const _innerRef = useRef<HTMLInputElement>(null);
    const _wrapper = useRef<HTMLDivElement>(null);
    const _checkboxClassName: string[] = ["har-checkbox"];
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
    useValidationScroll(_wrapper, validation);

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
      <div ref={_wrapper} className="har-checkbox-wrapper">
        <label>
          <input
            ref={_innerRef}
            type={"checkbox"}
            {...attributes}
            aria-describedby={describedBy}
            size={0}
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
