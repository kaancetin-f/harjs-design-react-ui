"use client";

import React, { useRef, useState } from "react";
import IProps from "./IProps";
import "../../../../assets/css/components/form/checkbox-card/styles.css";
import Utils from "../../../../libs/infrastructure/shared/Utils";
import Checkbox from "../Checkbox";
import Title from "../../../data-display/typography/title/Title";
import Paragraph from "../../../data-display/typography/paragraph/Paragraph";
import useValidationScroll from "../../../../libs/core/application/hooks/useValidationScroll";

const CheckboxCard: React.FC<IProps> = ({
  title,
  description,
  icon,
  variant = "outlined",
  color = "white",
  border = { radius: "6" },
  size = "sm",
  orientation = "vertical",
  validation,
  className,
  ...attributes
}) => {
  // refs
  const _wrapper = useRef<HTMLDivElement>(null);
  const _cardClassName: string[] = ["har-checkbox-card"];
  const _contentClassName: string[] = ["content"];

  // states
  const [internalChecked, setInternalChecked] = useState<boolean>(attributes.defaultChecked ?? false);

  // hooks
  useValidationScroll(_wrapper, validation);

  // variables
  const isControlled = attributes.checked !== undefined;
  const isChecked = isControlled ? (attributes.checked ?? false) : internalChecked;

  const checkboxVariant = attributes.disabled
    ? "surface-borderless"
    : color === "white" || variant === "filled" || variant === "surface" || variant === "surface-borderless"
      ? "filled"
      : variant;

  let checkboxColor = color;
  if (validation?.text) checkboxColor = "red";
  else if (attributes.disabled) checkboxColor = "gray";
  else if (variant === "filled" && color !== "white") checkboxColor = "white";
  // Nötr (white) kart tasarım sistemindeki gibi standart Brand kontrolü kullanır
  else if (color === "white") checkboxColor = "primary";

  _contentClassName.push(orientation === "horizontal" ? "horizontal" : "vertical");
  _cardClassName.push(isChecked ? "checked" : "unchecked");
  _cardClassName.push(
    ...Utils.GetClassName(
      attributes.disabled ? "surface-borderless" : variant,
      undefined,
      validation?.text ? "red" : attributes.disabled ? "gray" : color,
      border,
      undefined,
      undefined,
      className,
    ),
  );
  if (attributes.disabled) _cardClassName.push("disabled");
  if (icon) _cardClassName.push("has-icon");

  // methods
  const handleToggle = () => {
    if (attributes.disabled) return;

    const nextChecked = !isChecked;
    if (!isControlled) setInternalChecked(nextChecked);

    attributes.onChange?.({ target: { checked: nextChecked } } as React.ChangeEvent<HTMLInputElement>);
  };

  return (
    <div ref={_wrapper} className="har-checkbox-card-wrapper">
      <div
        className={_cardClassName.join(" ")}
        role="checkbox"
        aria-checked={isChecked}
        aria-disabled={attributes.disabled || undefined}
        tabIndex={attributes.disabled ? -1 : 0}
        onClick={handleToggle}
        onKeyDown={(event) => {
          if (event.key !== " " && event.key !== "Enter") return;

          event.preventDefault();
          handleToggle();
        }}
      >
        <div className={_contentClassName.join(" ")}>
          {icon && <span className="icon">{icon}</span>}
          {title && (
            <Title size="md" fontWeight="600">
              {title}
            </Title>
          )}
          {description && <Paragraph size="xs">{description}</Paragraph>}
        </div>

        <Checkbox
          variant={checkboxVariant}
          color={checkboxColor}
          size={size}
          checked={isChecked}
          disabled={attributes.disabled}
          name={attributes.name}
          value={attributes.value}
          id={attributes.id}
          tabIndex={-1}
          readOnly
        />
      </div>

      {validation?.text && <div className="har-validation-text">{validation.text}</div>}
    </div>
  );
};

CheckboxCard.displayName = "Checkbox.Card";
export default CheckboxCard;
