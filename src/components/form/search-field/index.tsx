"use client";

import React, { useRef, useState } from "react";
import IProps from "./IProps";
import "../../../assets/css/components/form/search-field/styles.css";
import useTranslation from "../../../libs/core/application/hooks/useTranslation";
import { Icon } from "../../icons";
import ISearchFieldLocale from "../../../libs/core/application/locales/search-field/ISearchFieldLocale";
import SearchFieldTR from "../../../libs/core/application/locales/search-field/tr";
import SearchFieldEN from "../../../libs/core/application/locales/search-field/en";

// Caner: büyüteç ve temizle ikonu Sm 16 / Md 20 / Lg 24px.
const ICON_SIZE = { sm: 16, md: 20, lg: 24 } as const;

const SearchField: React.FC<IProps> = ({
  size = "md",
  value,
  defaultValue = "",
  onChange,
  onClear,
  shortcut,
  icon,
  disabled,
  config,
  className,
  style,
  ...attributes
}) => {
  // refs
  const _input = useRef<HTMLInputElement>(null);

  // states
  const [uncontrolled, setUncontrolled] = useState(defaultValue);

  // hooks
  const { t } = useTranslation<ISearchFieldLocale>(String(config?.locale ?? "tr"), {
    tr: { ...SearchFieldTR },
    en: { ...SearchFieldEN },
  });

  // variables
  const current = value ?? uncontrolled;
  const filled = current.length > 0;

  // refs -> Class names
  const _searchFieldClassName: string[] = ["har-search-field", `size-${size}`];
  if (filled) _searchFieldClassName.push("is-filled");
  if (disabled) _searchFieldClassName.push("is-disabled");
  if (className) _searchFieldClassName.push(className);

  // methods
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (value === undefined) setUncontrolled(event.target.value);
    onChange?.(event.target.value, event);
  };

  const handleClear = () => {
    if (value === undefined) setUncontrolled("");
    onChange?.("");
    onClear?.();
    _input.current?.focus();
  };

  return (
    <div className={_searchFieldClassName.join(" ")} style={style}>
      {icon ? (
        <span className="search-icon" aria-hidden>
          {icon}
        </span>
      ) : (
        <Icon className="search-icon" icon="MagnifyingGlass" size={ICON_SIZE[size]} />
      )}
      <input
        aria-label={attributes["aria-labelledby"] ? undefined : t("SearchField.Label")}
        {...attributes}
        ref={_input}
        type="search"
        value={current}
        disabled={disabled}
        aria-keyshortcuts={shortcut && shortcut.length > 0 ? shortcut.join("+") : undefined}
        onChange={handleChange}
      />
      {filled && !disabled ? (
        <button type="button" className="clear" aria-label={t("SearchField.Clear")} onClick={handleClear}>
          <Icon icon="X" size={ICON_SIZE[size]} />
        </button>
      ) : null}
      {!filled && shortcut && shortcut.length > 0 ? (
        <span className="shortcut" aria-hidden>
          {shortcut.map((key) => (
            <kbd key={key} className="keycap">
              {key}
            </kbd>
          ))}
        </span>
      ) : null}
    </div>
  );
};

SearchField.displayName = "SearchField";
export default SearchField;
