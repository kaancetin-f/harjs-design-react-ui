"use client";

import React, { useRef, useState } from "react";
import IProps from "./IProps";
import "../../../../assets/css/components/form/checkbox-card/styles.css";
import Utils from "../../../../libs/infrastructure/shared/Utils";
import Checkbox from "../../checkbox/Checkbox";
import { useRadioGroup } from "../group/context";
import Title from "../../../data-display/typography/title/Title";
import Paragraph from "../../../data-display/typography/paragraph/Paragraph";
import useValidationScroll from "../../../../libs/core/application/hooks/useValidationScroll";

const RadioCard: React.FC<IProps> = ({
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
  const group = useRadioGroup();

  // variables
  const resolvedName = attributes.name ?? group?.name;
  const isControlled = attributes.checked !== undefined;
  const isChecked = isControlled ? (attributes.checked ?? false) : internalChecked;

  const radioVariant = attributes.disabled
    ? "surface-borderless"
    : color === "white" || variant === "filled" || variant === "surface" || variant === "surface-borderless"
      ? "filled"
      : variant;

  let radioColor = color;
  if (validation?.text) radioColor = "red";
  else if (attributes.disabled) radioColor = "gray";
  else if (variant === "filled" && color !== "white") radioColor = "white";
  // Nötr (white) kart tasarım sistemindeki gibi standart Brand kontrolü kullanır
  else if (color === "white") radioColor = "primary";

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
  const handleSelect = () => {
    if (attributes.disabled || isChecked) return;

    if (!isControlled) setInternalChecked(true);

    attributes.onChange?.({
      target: {
        checked: true,
        value: attributes.value ?? "",
        name: resolvedName ?? "",
      },
    } as React.ChangeEvent<HTMLInputElement>);
  };

  return (
    <div ref={_wrapper} className="har-checkbox-card-wrapper">
      <div
        className={_cardClassName.join(" ")}
        role="radio"
        aria-checked={isChecked}
        aria-disabled={attributes.disabled || undefined}
        tabIndex={attributes.disabled ? -1 : 0}
        onClick={handleSelect}
        onKeyDown={(event) => {
          if (event.key !== " " && event.key !== "Enter") return;

          event.preventDefault();
          handleSelect();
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
          type="radio"
          border={{ radius: "full" }}
          variant={radioVariant}
          color={radioColor}
          size={size}
          checked={isChecked}
          disabled={attributes.disabled}
          name={resolvedName}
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

RadioCard.displayName = "Radio.Card";
export default RadioCard;
