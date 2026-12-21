"use client";

import React, { useId } from "react";
import IProps from "./IProps";
import "../../../../assets/css/components/form/input/textarea.css";

// Figma Textarea: Standard Input ile aynı etiket ve çerçeve, çok satırlı ve dikeyde boyutlanabilir.
const Textarea: React.FC<IProps> = ({ label, validation, className, rows = 4, ...attributes }) => {
  // refs
  const _textareaClassName: string[] = ["har-textarea", ...(className ? [className] : [])];
  if (validation?.text) _textareaClassName.push("is-error");
  if (attributes.disabled) _textareaClassName.push("disabled");

  // hooks
  const generatedId = useId();

  // variables
  const textareaId = attributes.id ?? generatedId;
  const errorId = `${textareaId}-error`;

  return (
    <div className={_textareaClassName.join(" ")}>
      {label ? (
        <label className="label" htmlFor={textareaId}>
          {label}
          {validation ? (
            <span className="required" aria-hidden="true">
              {" *"}
            </span>
          ) : null}
        </label>
      ) : null}

      <textarea
        {...attributes}
        id={textareaId}
        rows={rows}
        aria-invalid={validation?.text ? true : undefined}
        aria-describedby={validation?.text ? errorId : attributes["aria-describedby"]}
      />

      {validation?.text ? (
        <span id={errorId} className="har-validation-text">
          {validation.text}
        </span>
      ) : null}
    </div>
  );
};

Textarea.displayName = "Input.Textarea";
export default Textarea;
