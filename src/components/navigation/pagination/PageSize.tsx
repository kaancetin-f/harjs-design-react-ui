"use client";

import React, { useId, useLayoutEffect, useRef, useState } from "react";
import ReactDOM from "react-dom";
import Button from "../../form/button";
import { menuPosition, nextMenuIndex } from "../../form/button/action/helpers";
import { Icon } from "../../icons";
import { Option } from "../../../libs/infrastructure/types";

// Liste ile düğme arasındaki boşluk (px): --space-4
const LIST_GAP = 4;

interface IProps {
  label: string;
  value: Option;
  options: Option[];
  disabled?: boolean;
  onChange: (option: Option) => void;
}

const PageSize: React.FC<IProps> = ({ label, value, options, disabled, onChange }) => {
  // refs
  const _trigger = useRef<HTMLDivElement>(null);
  const _list = useRef<HTMLUListElement>(null);

  // states
  const [open, setOpen] = useState<boolean>(false);

  // hooks
  const listId = useId();

  // methods
  const getItems = () => Array.from(_list.current?.querySelectorAll<HTMLLIElement>('[role="option"]') ?? []);

  const handlePosition = () => {
    if (!_trigger.current || !_list.current) return;

    const position = menuPosition(
      _trigger.current.getBoundingClientRect(),
      _list.current.getBoundingClientRect(),
      { width: window.innerWidth, height: window.innerHeight },
      LIST_GAP,
    );
    _list.current.style.top = `${position.top}px`;
    _list.current.style.left = `${position.left}px`;
    _list.current.style.visibility = "visible";
  };

  const close = () => {
    setOpen(false);
    _trigger.current?.querySelector("button")?.focus();
  };

  const handleSelect = (option: Option) => {
    close();
    if (option.value !== value.value) onChange(option);
  };

  const handleTriggerKeyDown = (event: React.KeyboardEvent) => {
    if (disabled || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) return;
    event.preventDefault();
    setOpen(true);
  };

  const handleListKeyDown = (event: React.KeyboardEvent) => {
    const items = getItems();
    const current = items.indexOf(document.activeElement as HTMLLIElement);

    if (event.key === "Escape" || event.key === "Tab") {
      event.preventDefault();
      // Tablo bir Modal ya da Drawer içindeyse Escape yalnız listeyi kapatır
      event.nativeEvent.stopPropagation();
      close();
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (options[current]) handleSelect(options[current]);
      return;
    }

    const next = nextMenuIndex(current, items.length, event.key);
    if (next === null) return;
    event.preventDefault();
    items[next]?.focus();
  };

  // useEffects
  // Liste açılınca konumlanır ve seçili satıra odaklanır; kaydırma ve boyut değişiminde düğmeyi izler
  useLayoutEffect(() => {
    if (!open || !_trigger.current || !_list.current) return;

    handlePosition();

    const items = getItems();
    (items.find((item) => item.ariaSelected === "true") ?? items[0])?.focus({ preventScroll: true });

    const handleClickOutSide = (event: MouseEvent) => {
      const target = event.target as Node;
      if (_trigger.current?.contains(target) || _list.current?.contains(target)) return;
      setOpen(false);
    };

    document.addEventListener("click", handleClickOutSide);
    window.addEventListener("scroll", handlePosition, true);
    window.addEventListener("resize", handlePosition);

    return () => {
      document.removeEventListener("click", handleClickOutSide);
      window.removeEventListener("scroll", handlePosition, true);
      window.removeEventListener("resize", handlePosition);
    };
  }, [open]);

  return (
    <div className="page-size">
      <span className="page-size-label">{label}</span>

      <div ref={_trigger} className="page-size-trigger" onKeyDown={handleTriggerKeyDown}>
        <Button
          variant="borderless"
          color="gray"
          size="sm"
          disabled={disabled}
          icon={{ element: <Icon icon="ChevronDown" size={16} />, position: "end" }}
          aria-label={`${label}: ${value.text}`}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          onClick={() => setOpen((prev) => !prev)}
        >
          {value.text}
        </Button>
      </div>

      {open &&
        ReactDOM.createPortal(
          <ul
            ref={_list}
            id={listId}
            className="har-pagination-sizes"
            role="listbox"
            aria-label={label}
            onKeyDown={handleListKeyDown}
          >
            {options.map((option) => (
              <li
                key={option.value}
                role="option"
                tabIndex={-1}
                aria-selected={option.value === value.value}
                onClick={() => handleSelect(option)}
              >
                <span>{option.text}</span>
                {option.value === value.value && <Icon icon="Check" size={16} />}
              </li>
            ))}
          </ul>,
          document.body,
        )}
    </div>
  );
};

PageSize.displayName = "Pagination.PageSize";
export default PageSize;
