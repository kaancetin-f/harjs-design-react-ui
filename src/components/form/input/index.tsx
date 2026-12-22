"use client";

import React, {
  ChangeEvent,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useId,
  useState,
} from "react";
import "../../../assets/css/components/form/input/styles.css";
import IProps from "./IProps";
import Utils from "../../../libs/infrastructure/shared/Utils";
import { Icon } from "../../icons";
import { useTranslation } from "@harjs/translation";
import IInputLocale from "../../../libs/core/application/locales/input/IInputLocale";
import InputTR from "../../../libs/core/application/locales/input/tr";
import InputEN from "../../../libs/core/application/locales/input/en";
import FormattedDecimal from "./formatted-decimal/FormattedDecimal";
import Phone from "./phone/Phone";
import Decimal from "./decimal/Decimal";
import { IChildrenProps } from "../../../libs/infrastructure/types/IGlobalProps";
import Pin from "./pin/Pin";
import Textarea from "./textarea/Textarea";

const BaseInput = forwardRef<HTMLInputElement, IProps>(
  (
    {
      children,
      variant = "outlined",
      color = "gray",
      border = { radius: "4" },
      size = "md",
      upperCase,
      validation,
      config,
      label,
      ...attributes
    },
    ref,
  ) => {
    // refs
    const _innerRef = useRef<HTMLInputElement>(null);
    const _label = useRef<HTMLLabelElement>(null);

    // states
    const [value, setValue] = useState<string | number | readonly string[] | undefined>("");
    const [labelMaxWidth, setLabelMaxWidth] = useState<number | undefined>(undefined);
    const [labelClipWidth, setLabelClipWidth] = useState<number>(0);
    const [passwordVisible, setPasswordVisible] = useState(false);

    // hooks
    const generatedId = useId();
    const { t } = useTranslation<IInputLocale>(String(config?.locale ?? "tr"), {
      tr: { ...InputTR },
      en: { ...InputEN },
    });
    // Dışarıdan gelen ref'i _innerRef'e bağla.
    useImperativeHandle(ref, () => _innerRef.current as HTMLInputElement);

    // variables
    const _wrapperClassName: string[] = ["har-input-wrapper"];
    const hasPasswordToggle = attributes.type === "password" && config?.passwordToggle !== false;
    const inputType = hasPasswordToggle && passwordVisible ? "text" : attributes.type;
    // label verilince etiket alanın üstünde sabit durur; placeholder yalnız yer tutucudur.
    const isFloating = !label;
    // Zorunluluk işareti: required verilmişse ya da (eski kullanım) validation tanımlıysa görünür
    const isRequired = Boolean(attributes.required) || Boolean(validation);
    const inputId = attributes.id ?? generatedId;

    _wrapperClassName.push(
      ...Utils.GetClassName(
        variant,
        undefined,
        !Utils.IsNullOrEmpty(validation?.text) ? "red" : color,
        border,
        size,
        undefined,
        attributes.className,
      ),
    );

    if (attributes.disabled) _wrapperClassName.push("disabled");

    // methods
    const handleNumberChange = (delta: number) => {
      const current = Number(value) || 0;
      const newValue = current + delta;
      const dataset = (_innerRef.current as HTMLInputElement | null)?.dataset ?? {};

      setValue(newValue);

      attributes.onChange?.({
        target: {
          id: attributes.id ?? "",
          name: attributes.name ?? "",
          value: String(newValue),
          type: attributes.type ?? "number",
          dataset: dataset,
        },
      } as unknown as ChangeEvent<HTMLInputElement>);
    };

    const renderIcon = () => {
      const iconElements = React.Children.toArray(children).filter((child) => {
        return React.isValidElement(child) && child.type === Input.Icon;
      });

      // Parola alanında sağdaki göz düğmesi parolayı gösterip gizler.
      const passwordToggle = hasPasswordToggle ? (
        <span key="password-toggle" className="icon end password-toggle">
          <button
            type="button"
            aria-label={t(passwordVisible ? "Input.Password.Hide" : "Input.Password.Show")}
            aria-pressed={passwordVisible}
            disabled={attributes.disabled}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => setPasswordVisible((visible) => !visible)}
          >
            <Icon icon={passwordVisible ? "EyeSlash" : "Eye"} size={16} />
          </button>
        </span>
      ) : null;

      if (iconElements.length === 0 && !passwordToggle) return null;

      return [
        ...iconElements.map((child) => {
          if (React.isValidElement(child)) return React.cloneElement(child);

          return child;
        }),
        passwordToggle,
      ];
    };

    const renderAddon = (position: "before" | "after") => {
      const addons = React.Children.toArray(children).filter((child) => {
        return (
          React.isValidElement(child) && child.type === (position === "before" ? Input.AddonBefore : Input.AddonAfter)
        );
      });

      if (addons.length === 0) return null;

      return addons.map((child, index) => {
        const isFirst = index === 0;
        const isLast = index === addons.length - 1 && addons.length > 1;
        const isMiddle = !isFirst && !isLast;

        if (React.isValidElement(child))
          return (
            <div
              key={child.key ?? `addon-${position}-${index}`}
              className={[
                `addon-${position}`,
                position === "after" && isFirst && addons.length > 1 ? "n-first" : "first",
                isMiddle && "middle",
                isLast && "last",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {React.cloneElement(child)}
            </div>
          );

        return child;
      });
    };

    // Özel büyük harfe dönüştürme işlevi.
    const convertToUpperCase = (str: string) => {
      return str
        .replace(/ş/g, "S")
        .replace(/Ş/g, "S")
        .replace(/ı/g, "I")
        .replace(/I/g, "I")
        .replace(/ç/g, "C")
        .replace(/Ç/g, "C")
        .replace(/ğ/g, "G")
        .replace(/Ğ/g, "G")
        .replace(/ö/g, "O")
        .replace(/Ö/g, "O")
        .replace(/ü/g, "U")
        .replace(/Ü/g, "U")
        .replace(/[a-z]/g, (match) => match.toUpperCase());
    };

    // useEffects
    useEffect(() => {
      if (attributes.value !== undefined) setValue(attributes.value ?? "");
    }, [attributes.value]);

    useLayoutEffect(() => {
      const label = _label.current;
      const input = _innerRef.current;

      if (!label || !input) return;

      const measure = () => {
        if (!value || !attributes.placeholder) {
          setLabelMaxWidth(undefined);
          setLabelClipWidth(0);
          return;
        }

        // maxWidth kısıtı olmadan doğal genişliği ölç
        const previousMaxWidth = label.style.maxWidth;
        label.style.maxWidth = "none";
        const naturalWidth = label.getBoundingClientRect().width;
        label.style.maxWidth = previousMaxWidth;

        // Label'ın sığabileceği alan: input genişliği - sol offset - sağ boşluk
        const leftOffset = label.offsetLeft;
        const availableWidth = Math.max(0, input.offsetWidth - leftOffset - 8);

        setLabelMaxWidth(availableWidth);
        setLabelClipWidth(Math.min(naturalWidth, availableWidth));
      };

      measure();

      const resizeObserver = new ResizeObserver(measure);
      resizeObserver.observe(input);

      return () => resizeObserver.disconnect();
    }, [value, attributes.placeholder]);

    const field = (
      <div
        className={_wrapperClassName.map((c) => c).join(" ")}
        {...(validation?.text ? { style: { marginBottom: "var(--space-20)" } } : {})}
      >
        {renderAddon("before")}

        <div className="har-input">
          {renderIcon() && <div className="icon-element">{renderIcon()}</div>}

          {isFloating && attributes.placeholder && (
            <label
              ref={_label}
              className={value ? "visible" : "hidden"}
              {...(value && labelMaxWidth !== undefined ? { style: { maxWidth: labelMaxWidth } } : {})}
            >
              {attributes.placeholder}
              {isRequired ? (
                <span className="required" aria-hidden="true">
                  {" *"}
                </span>
              ) : null}
            </label>
          )}

          <div className="input" style={{ width: attributes.width }}>
            <input
              ref={_innerRef}
              {...attributes}
              id={inputId}
              type={inputType === "number" ? "text" : inputType}
              placeholder={
                isFloating && attributes.placeholder
                  ? `${attributes.placeholder}${isRequired ? " *" : ""}`
                  : attributes.placeholder
              }
              value={value ?? attributes.value} // `value` varsa onu kullan, yoksa `internalValue`'yu kullan
              // size={attributes.size || 20}
              // className={_inputClassName.map((c) => c).join(" ")}
              {...(attributes.type === "number"
                ? {
                    onKeyDown: (event) => {
                      const allowedKeys = ["Backspace", "Tab", "ArrowLeft", "ArrowRight", "Delete"];
                      const isNumberKey = /^[0-9]$/.test(event.key);

                      if (!isNumberKey && !allowedKeys.includes(event.key)) event.preventDefault();
                    },
                  }
                : {})}
              {...(isFloating && value && labelClipWidth > 0 && attributes.placeholder
                ? {
                    style: {
                      ...attributes.style,
                      clipPath: `polygon(
                                        -15px 0,
                                        10px -8px,
                                        10px 8px,
                                        calc(${labelClipWidth}px + 7px) 8px,
                                        calc(${labelClipWidth}px + 7px) -8px,
                                        100% -70px,
                                        calc(100% + 5px) calc(100% + 5px),
                                        -5px calc(100% + 5px)
                                      )`,
                    },
                  }
                : { style: { ...attributes.style } })}
              onChange={(event) => {
                if (attributes.disabled) return;

                (() => {
                  if (upperCase) event.target.value = convertToUpperCase(event.target.value);
                  setValue(event.target.value);
                })();

                (() => {
                  if (attributes.onChange) {
                    // Mevcut değeri alın
                    const { value } = event.target;
                    const currentValue = upperCase ? convertToUpperCase(value) : value;

                    // Yeni değeri oluşturun ve onChange fonksiyonunu çağırın
                    // const newValue = `${addon?.before ?? ""}${currentValue}${addon?.after ?? ""}`;

                    attributes.onChange({
                      ...event,
                      target: {
                        ...event.target,
                        id: event.target.id,
                        name: event.target.name,
                        value: currentValue,
                        type: event.target.type,
                        dataset: event.target.dataset,
                      },
                    });
                  }
                })();
              }}
            />

            {!attributes.disabled && attributes.type === "number" && (
              <div className="handle-number-button">
                <span onClick={() => handleNumberChange(1)}>
                  <Icon icon="ChevronUp" size={12} fill="var(--color-icon-secondary)" />
                </span>

                <span onClick={() => handleNumberChange(-1)}>
                  <Icon icon="ChevronDown" size={12} fill="var(--color-icon-secondary)" />
                </span>
              </div>
            )}
          </div>

          {validation?.text && <span className="har-validation-text">{validation.text}</span>}
        </div>

        {renderAddon("after")}
      </div>
    );

    if (isFloating) return field;

    return (
      <div className="har-input-field">
        <label className="har-input-label" htmlFor={inputId}>
          {label}
          {isRequired ? (
            <span className="required" aria-hidden="true">
              {" *"}
            </span>
          ) : null}
        </label>
        {field}
      </div>
    );
  },
);

type InputComponent = typeof BaseInput & {
  AddonBefore: (props: IChildrenProps) => React.JSX.Element;
  AddonAfter: (props: IChildrenProps) => React.JSX.Element;
  Icon: (
    props: IChildrenProps & React.HTMLAttributes<HTMLSpanElement> & { position: "start" | "end" },
  ) => React.JSX.Element;
  Decimal: typeof Decimal;
  FormattedDecimal: typeof FormattedDecimal;
  Pin: typeof Pin;
  Phone: typeof Phone;
  Textarea: typeof Textarea;
};

const Input = BaseInput as InputComponent;
Input.AddonBefore = ({ children }) => <>{children}</>;
Input.AddonAfter = ({ children }) => <>{children}</>;
Input.Icon = ({ children, position, ...attributes }) => {
  return (
    <span
      {...attributes}
      className={`icon ${position} ${attributes.className} ${attributes.onClick ? "cursor-pointer" : "cursor-text"}`}
    >
      {children}
    </span>
  );
};

Input.Decimal = Decimal;
Input.FormattedDecimal = FormattedDecimal;
Input.Phone = Phone;
Input.Pin = Pin;
Input.Textarea = Textarea;

BaseInput.displayName = "Input";
export default Input;
