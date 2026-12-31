"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import ReactDOM from "react-dom";
import { Props } from "./Props";
import "../../../assets/css/components/form/select/styles.css";
import Input from "../input";
import Chip from "../../data-display/chip";
import Checkbox from "../checkbox";
import { Option } from "../../../libs/infrastructure/types/index";
import Utils from "../../../libs/infrastructure/shared/Utils";
import { Icon } from "../../icons";
import useValidationScroll from "../../../libs/core/application/hooks/useValidationScroll";
import useTranslation from "../../../libs/core/application/hooks/useTranslation";
import ISelectLocale from "../../../libs/core/application/locales/select/ISelectLocale";
import SelectTR from "../../../libs/core/application/locales/select/tr";
import SelectEN from "../../../libs/core/application/locales/select/en";

// Seçenek listesi ile alan arasındaki boşluk (px): --space-4. Odak çerçevesi görünür kalır.
const OPTIONS_GAP = 4;

const Select: React.FC<Props> = (props) => {
  // variables
  const selectionCount = props.multiple === true && props.selectionCount === true;
  const {
    variant = "outlined",
    status,
    color = "gray",
    border = { radius: "4" },
    size = "md",
    style,
    options,
    value,
    onChange,
    onSearch,
    onClick,
    onCreate,
    multiple,
    placeholder,
    validation,
    upperCase,
    disabled,
    readOnly,
    label,
    required,
    config = { clear: true, validation: { text: "visible" } },
  } = props;
  // Floating alanda zorunluluk işareti boşken placeholder'ın, seçimden sonra etiketin yanında durur
  const isRequired = Boolean(required) || Boolean(validation);
  const placeholderText = `${placeholder ?? ""}${isRequired && placeholder ? " *" : ""}`;
  // refs
  const _mWrapperClassName: string[] = ["wrapper"];
  const _selectionClassName: string[] = ["selections"];
  const _arSelect = useRef<HTMLDivElement>(null);
  const _singleInput = useRef<HTMLInputElement>(null);
  const _multipleInput = useRef<HTMLDivElement>(null);
  const _placeholder = useRef<HTMLSpanElement>(null);
  const _options = useRef<HTMLDivElement>(null);
  const _optionItems = useRef<(HTMLLIElement | null)[]>([]);
  const _searchField = useRef<HTMLInputElement>(null);
  let _otoFocus = useRef<NodeJS.Timeout | null>(null).current;
  let _navigationIndex = useRef<number>(0);

  // states
  const [optionsOpen, setOptionsOpen] = useState<boolean>(false);
  const [filteredOptions, setFilteredOptions] = useState<Option[]>(() => options ?? []);
  const [isSearchTextEqual, setIsSearchTextEqual] = useState<boolean>(false);
  const [searchText, setSearchText] = useState<string>("");
  const [singleInputText, setSingleInputText] = useState<string>("");
  const [navigationIndex, setNavigationIndex] = useState<number>(0);

  // hooks
  // options referans kararlılığı için JSON key
  const optionsKey = useMemo(() => JSON.stringify(options), [options]);
  const { t } = useTranslation<ISelectLocale>(String(config?.locale ?? "tr"), {
    tr: { ...SelectTR },
    en: { ...SelectEN },
  });
  useValidationScroll(_arSelect, validation);

  // variables
  _selectionClassName.push(
    ...Utils.GetClassName(variant, undefined, validation?.text ? "red" : "gray", border, size, undefined, undefined),
  );
  if (disabled) _selectionClassName.push("disabled");

  // methods
  const handleBlur = () => setOptionsOpen(false);

  const handleClickOutSide = (event: MouseEvent) => {
    const target = event.target as Node | null;
    if (!target) return;
    // Option listesi body'ye portal; tetikleyici dışında sayılırsa menü seçimden önce kapanır.
    if (_arSelect.current?.contains(target)) return;
    if (_options.current?.contains(target)) return;
    setOptionsOpen(false);
  };

  const handleKeys = (event: KeyboardEvent) => {
    const key = event.key;
    const optionItems = _optionItems.current.filter((optionItem) => optionItem !== null);

    if (key === "ArrowUp" || key === "ArrowLeft") {
      setNavigationIndex((prev) => {
        const result = prev > 0 ? prev - 1 : optionItems.length - 1;
        _navigationIndex.current = result;
        return result;
      });
    } else if (key === "ArrowDown" || key === "ArrowRight") {
      setNavigationIndex((prev) => {
        const result = prev === optionItems.length - 1 ? 0 : prev + 1;
        _navigationIndex.current = result;
        return result;
      });
    } else if (key === "Enter") {
      if (_navigationIndex.current === -1) return;
      optionItems[_navigationIndex.current]?.click();
    } else if (key === "Escape") {
      setOptionsOpen(false);
    }
  };

  const handlePosition = () => {
    if (_options.current) {
      const optionRect = _options.current.getBoundingClientRect();
      const InpuRect = _singleInput.current
        ? _singleInput.current.getBoundingClientRect()
        : _multipleInput.current?.getBoundingClientRect();

      if (InpuRect) {
        const screenCenter = window.innerHeight / 2;
        const sx = window.scrollX || document.documentElement.scrollLeft || document.body.scrollLeft;
        const sy = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop;

        _options.current.style.visibility = "visible";
        _options.current.style.opacity = "1";
        _options.current.style.top = `${
          (InpuRect.top > screenCenter
            ? InpuRect.top - optionRect.height - OPTIONS_GAP
            : InpuRect.top + InpuRect.height + OPTIONS_GAP) + sy
        }px`;
        _options.current.style.left = `${InpuRect.left + sx}px`;
        _options.current.style.minWidth = "var(--size-200)";
        _options.current.style.width = `${InpuRect.width}px`;
      }
    }
  };

  const handleItemSelected = (option: Option) => {
    if (multiple) {
      const hasItem = value.some((item) => item.value === option.value && item.text === option.text);
      if (hasItem) onChange(value.filter((v) => !(v.value === option.value && v.text === option.text)));
      else onChange([...value, option]);
    } else {
      onChange(option);
      setOptionsOpen(false);
    }
  };

  const handleSelectAll = () => {
    if (!multiple || filteredOptions.length === 0) return;

    const allFilteredSelected = filteredOptions.every((option) =>
      value.some((item) => item.value === option.value && item.text === option.text),
    );

    if (allFilteredSelected) {
      onChange(
        value.filter(
          (item) => !filteredOptions.some((option) => option.value === item.value && option.text === item.text),
        ),
      );
      return;
    }

    const nextValue = [...value];
    filteredOptions.forEach((option) => {
      if (!nextValue.some((item) => item.value === option.value && item.text === option.text)) {
        nextValue.push(option);
      }
    });
    onChange(nextValue);
  };

  const handleCleanSelection = () => {
    if (multiple) {
      if (_searchField.current) setSearchText("");
      onChange([]);
    } else {
      if (_singleInput.current) {
        setSingleInputText("");
        _singleInput.current.placeholder = placeholderText;
      }
      onChange(undefined);
    }
    setOptionsOpen(false);
  };

  const createField = () => {
    if (!onCreate) return;

    return (
      <div
        className="no-options-field"
        onClick={(event) => {
          event.stopPropagation();
          onCreate({ value: "", text: singleInputText });
          setOptionsOpen(false);
        }}
      >
        {options.length === 0 && (singleInputText.length === 0 || searchText.length === 0) ? (
          <span className="text">{t("Select.Empty.Text")}</span>
        ) : (
          <span className="add-item">
            <span className="plus">+</span>
            {singleInputText.length !== 0 ? singleInputText : searchText}
          </span>
        )}
      </div>
    );
  };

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
  // value değiştiğinde input metnini güncelle
  useEffect(() => {
    if (multiple) setSearchText("");
    else setSingleInputText(value?.text ?? "");
  }, [value, multiple]);

  // options dışarıdan değiştiğinde filtreyi güncelle (searchText ile uyumlu)
  useEffect(() => {
    setFilteredOptions(
      (options ?? []).filter((option) => option.text.toLocaleLowerCase().includes(searchText.toLocaleLowerCase())),
    );
    setIsSearchTextEqual(
      (options ?? []).some((option) => option.text.toLocaleLowerCase() === searchText.toLocaleLowerCase()),
    );
    // optionsKey kullanarak referans karşılaştırması yerine içerik karşılaştırması yapıyoruz
    // options içeriği optionsKey ile, arama metni kendi effect'iyle izlenir
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [optionsKey]);

  // options paneli açılıp kapandığında
  useEffect(() => {
    if (optionsOpen) {
      setTimeout(() => handlePosition(), 0);

      if (!multiple && _singleInput.current) {
        setSingleInputText("");
        _singleInput.current.placeholder = value?.text || placeholderText || "";
      }

      _otoFocus = setTimeout(() => {
        if (_searchField.current) _searchField.current.focus();
      }, 250);

      window.addEventListener("blur", handleBlur);
      document.addEventListener("click", handleClickOutSide);
      document.addEventListener("keydown", handleKeys);
    } else {
      setTimeout(() => setSearchText(""), 300);

      if (multiple) {
        if (_searchField.current) _searchField.current.value = "";
      } else {
        if (_singleInput.current) {
          setSingleInputText(value?.text ?? "");
          _singleInput.current.placeholder = placeholderText;
        }
      }
    }

    return () => {
      _otoFocus && clearTimeout(_otoFocus);
      window.removeEventListener("blur", handleBlur);
      document.removeEventListener("click", handleClickOutSide);
      document.removeEventListener("keydown", handleKeys);
    };
    // Yalnız açılıp kapanırken çalışmalı; seçim değişince dinleyiciler yeniden kurulmaz
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [optionsOpen]);

  useEffect(() => {
    if (searchText.length > 0 && onSearch) {
      onSearch(searchText);
    } else {
      setFilteredOptions(
        (options ?? []).filter((option) => {
          if (!optionsOpen) return true;
          return option.text.toLowerCase().includes(searchText.toLowerCase());
        }),
      );
      setIsSearchTextEqual(
        (options ?? []).some((option) => {
          if (!optionsOpen) return false;
          return option.text.toLowerCase() === searchText.toLowerCase();
        }),
      );
    }

    setNavigationIndex(0);
    _navigationIndex.current = 0;

    const optionItems = _optionItems.current.filter((item) => item !== null);
    optionItems[_navigationIndex.current]?.classList.add("navigate-with-arrow-keys");

    setTimeout(() => handlePosition(), 0);
    // options değişimini optionsKey effect'i karşılar; burada yalnız arama metni izlenir
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  // klavye navigasyonu highlight
  useEffect(() => {
    _optionItems.current.forEach((item, index) => {
      item?.classList.toggle("navigate-with-arrow-keys", index === navigationIndex);
      if (index === navigationIndex) item?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }, [navigationIndex]);

  // Arama listeyi daraltınca satırlar yer değiştirir; vurgu yeni sıraya göre taşınır
  useEffect(() => {
    if (!optionsOpen) return;

    _optionItems.current.length = filteredOptions.length;
    _optionItems.current.forEach((item, index) =>
      item?.classList.toggle("navigate-with-arrow-keys", index === _navigationIndex.current),
    );
    // Yalnız liste değişince gerekir; açılış ve ok tuşlarını diğer effect'ler yönetir
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredOptions]);

  // variables
  const selectedFilteredCount = multiple
    ? filteredOptions.filter((option) => value.some((item) => item.value === option.value && item.text === option.text))
        .length
    : 0;

  const allFilteredSelected =
    multiple && filteredOptions.length > 0 && selectedFilteredCount === filteredOptions.length;

  return (
    <div ref={_arSelect} className={`har-select-wrapper${label ? " has-label" : ""}`}>
      {/* Standard Select: çoklu seçimde etiket alanın üstünde sabit durur; tekli seçimde Input çizer. */}
      {multiple && label ? (
        <span className="har-input-label">
          {label}
          {isRequired ? (
            <span className="required" aria-hidden="true">
              {" *"}
            </span>
          ) : null}
        </span>
      ) : null}
      {/* :Begin: Select and Multiple Select Field */}
      <div ref={_multipleInput} className="har-select">
        {multiple ? (
          <div className={_mWrapperClassName.join(" ")}>
            <div
              {...(value.length > 0 && !label
                ? {
                    style: {
                      clipPath: `polygon(
                            -15px 0,
                            10px -5px,
                            10px 5px,
                            calc(${_placeholder.current?.getBoundingClientRect().width}px + 7px) 5px,
                            calc(${_placeholder.current?.getBoundingClientRect().width}px + 7px) -5px,
                            100% -70px,
                            calc(100% + 5px) calc(100% + 5px),
                            -5px calc(100% + 5px)
                          )`,
                    },
                  }
                : {})}
              className={_selectionClassName.join(" ")}
              onClick={() => {
                if (disabled || readOnly) return;
                onClick && onClick();
                setOptionsOpen((prev) => !prev);
              }}
            >
              <div className="items">
                {selectionCount
                  ? value.length > 0 && (
                      <span className="selection-count">{t("Select.SelectionCount.Text", value.length)}</span>
                    )
                  : value.map((_value) => (
                      <Chip
                        key={`${_value.value}-${_value.text}`}
                        variant={status?.selected?.variant || "outlined"}
                        color={status?.selected?.color || "primary"}
                        text={_value.text}
                        size={status?.selected?.size || size}
                        border={{ radius: "full" }}
                        {...(!disabled &&
                          !readOnly && {
                            onDelete: () => {
                              onChange(value.filter((v) => !(v.value === _value.value && v.text === _value.text)));
                            },
                          })}
                      />
                    ))}
              </div>
              {config?.clear === true && value.length > 0 && !disabled && !readOnly && (
                <button
                  type="button"
                  className="clear"
                  aria-label={t("Select.Clear.Text")}
                  onClick={(event) => {
                    event.stopPropagation();
                    handleCleanSelection();
                  }}
                >
                  <Icon icon="X" size={16} />
                </button>
              )}

              <span className="toggle-arrow" aria-hidden="true">
                {optionsOpen ? <Icon icon="ChevronUp" size={16} /> : <Icon icon="ChevronDown" size={16} />}
              </span>
            </div>

            <span
              ref={_placeholder}
              className={`placeholder ${value.length > 0 ? "visible" : "hidden"}`}
              onClick={() => {
                if (disabled || readOnly) return;
                onClick && onClick();
                setOptionsOpen((prev) => !prev);
              }}
            >
              {placeholder}
              {isRequired ? (
                <span className="required" aria-hidden="true">
                  {" *"}
                </span>
              ) : null}
            </span>
          </div>
        ) : (
          <div className="single">
            <Input
              ref={_singleInput}
              style={{ ...style }}
              variant={variant}
              color={!Utils.IsNullOrEmpty(validation?.text) ? "red" : color}
              border={{ radius: border.radius }}
              size={size}
              value={singleInputText}
              onClick={() => {
                if (disabled || readOnly) return;
                onClick && onClick();
                setOptionsOpen((prev) => !prev);
              }}
              onChange={(event) => {
                !optionsOpen && setOptionsOpen(true);
                if (upperCase) event.target.value = convertToUpperCase(event.target.value);
                setSingleInputText(event.target.value);
              }}
              onKeyUp={(event) => {
                if (event.key === "Enter") return;
                setSearchText(event.currentTarget.value);
              }}
              placeholder={placeholder}
              label={label}
              required={isRequired}
              validation={
                validation
                  ? {
                      ...validation,
                      text: config.validation?.text === "visible" ? validation?.text : "",
                    }
                  : undefined
              }
              disabled={disabled}
              readOnly={readOnly}
            ></Input>

            <span className="actions">
              {config?.clear === true && value && !disabled && !readOnly && (
                <button
                  type="button"
                  className="clear"
                  aria-label={t("Select.Clear.Text")}
                  onClick={(event) => {
                    event.stopPropagation();
                    handleCleanSelection();
                  }}
                >
                  <Icon icon="X" size={16} />
                </button>
              )}

              <span className="toggle-arrow" aria-hidden="true">
                {optionsOpen ? <Icon icon="ChevronUp" size={16} /> : <Icon icon="ChevronDown" size={16} />}
              </span>
            </span>
          </div>
        )}

        {multiple && validation && config.validation?.text === "visible" && (
          <span className="har-validation-text">{validation.text}</span>
        )}
      </div>
      {/* :End: Select and Multiple Select Field */}

      {/* :Begin: Options Field */}
      {!disabled &&
        optionsOpen &&
        ReactDOM.createPortal(
          <div ref={_options} className="har-select-options">
            {multiple && (
              <div className="search-field">
                <Input
                  ref={_searchField}
                  variant="outlined"
                  placeholder={t("Select.Search.Placeholder")}
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                  onClick={(event) => event.stopPropagation()}
                />
              </div>
            )}

            {multiple && filteredOptions.length > 0 && (
              <div
                className={["select-all", allFilteredSelected ? "selected" : ""].filter(Boolean).join(" ")}
                role="button"
                tabIndex={0}
                onClick={(event) => {
                  event.stopPropagation();
                  handleSelectAll();
                }}
                onKeyDown={(event) => {
                  if (event.key !== "Enter" && event.key !== " ") return;
                  event.preventDefault();
                  handleSelectAll();
                }}
              >
                <Checkbox checked={!!allFilteredSelected} readOnly tabIndex={-1} aria-hidden />
                <span className="label">
                  {allFilteredSelected ? t("Select.ClearAll.Text") : t("Select.SelectAll.Text")}
                </span>
                <span className="count">
                  {selectedFilteredCount}/{filteredOptions.length}
                </span>
              </div>
            )}

            {filteredOptions.length > 0 ? (
              <ul role="listbox" aria-multiselectable={multiple || undefined}>
                {onCreate && !isSearchTextEqual && searchText.length > 0 && <li>{createField()}</li>}

                {filteredOptions.map((option, index) => {
                  const isItem = multiple && value.some((_value) => _value.value === option.value);
                  const isSelected = multiple ? isItem : value?.value === option.value;

                  return (
                    <li
                      key={`${option.value}-${option.text}`}
                      ref={(element) => {
                        if (!element) return;
                        _optionItems.current[index] = element;
                      }}
                      role="option"
                      aria-selected={isSelected}
                      className={isSelected ? "selected" : undefined}
                      onClick={(event) => {
                        event.stopPropagation();
                        handleItemSelected(option);
                      }}
                    >
                      {multiple && <Checkbox checked={isItem} readOnly tabIndex={-1} aria-hidden />}
                      <span>{option.text}</span>
                    </li>
                  );
                })}
              </ul>
            ) : !onCreate ? (
              <div className="no-options-field">
                <span className="text">{t("Select.Empty.Text")}</span>
              </div>
            ) : (
              createField()
            )}
          </div>,
          document.body,
        )}
      {/* :End: Options Field */}
    </div>
  );
};

Select.displayName = "Select";

export default Select;
