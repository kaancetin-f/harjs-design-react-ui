"use client";

import React, { useId, useLayoutEffect, useRef, useState } from "react";
import ReactDOM from "react-dom";
import IProps from "./IProps";
import "../../../../assets/css/components/form/button-action/styles.css";
import "../../../../assets/css/components/form/button-split/styles.css";
import IButtonProps from "../IProps";
import Button from "../Button";
import { Icon } from "../../../icons";
import { menuPosition, nextMenuIndex } from "../action/helpers";

// Caner: menü tetikleyicinin 6px altında (ya da üstünde) açılır.
const MENU_GAP = 6;

const ButtonSplit: React.FC<IProps> = ({
  children,
  variant = "outlined",
  color = "gray",
  size,
  border,
  icon,
  upperCase,
  loading,
  spinner,
  disabled,
  fullWidth,
  align,
  className,
  onClick,
  ...attributes
}) => {
  // refs
  const _wrapper = useRef<HTMLDivElement>(null);
  const _list = useRef<HTMLDivElement>(null);
  const _splitClassName: string[] = ["har-button-split"];
  const _label: React.ReactNode[] = [];
  const _menuItems: React.ReactElement<IButtonProps>[] = [];

  if (fullWidth) _splitClassName.push("full-width");
  if (className) _splitClassName.push(className);

  React.Children.forEach(children, (child) => {
    if (React.isValidElement(child) && (child.type as { displayName?: string }).displayName === "Button") {
      _menuItems.push(child as React.ReactElement<IButtonProps>);
    } else if (child != null && child !== false) {
      _label.push(child);
    }
  });

  // states
  const [open, setOpen] = useState<boolean>(false);

  // hooks
  const menuId = useId();

  // methods
  const getItems = () =>
    Array.from(_list.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)') ?? []);

  const focusTrigger = () => _wrapper.current?.querySelector<HTMLButtonElement>(".split-trigger")?.focus();

  const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const items = getItems();
    const next = nextMenuIndex(items.indexOf(document.activeElement as HTMLButtonElement), items.length, event.key);
    if (next === null) return;

    event.preventDefault();
    items[next]?.focus();
  };

  const handlePosition = () => {
    if (!_wrapper.current || !_list.current) return;

    const position = menuPosition(
      _wrapper.current.getBoundingClientRect(),
      _list.current.getBoundingClientRect(),
      { width: window.innerWidth, height: window.innerHeight },
      MENU_GAP,
    );

    _list.current.style.top = `${position.top}px`;
    _list.current.style.left = `${position.left}px`;
    _list.current.style.visibility = "visible";
    _list.current.style.opacity = "1";
  };

  const renderChildren = () => {
    return React.Children.map(_menuItems, (child) => {
      if (!React.isValidElement<IButtonProps>(child)) return child;

      return React.cloneElement(child, {
        color: "gray",
        size,
        upperCase,
        ...child.props,
        role: "menuitem",
        variant: "borderless",
        onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
          setOpen(false);
          focusTrigger();
          child.props.onClick?.(event);
        },
      });
    });
  };

  // useEffects
  // Menü açıldığında konumla, ilk öğeye odaklan; dışarı tıklama, Escape ve yeniden boyutlandırmada kapat.
  useLayoutEffect(() => {
    if (!open) return;

    handlePosition();
    getItems()[0]?.focus();

    const handleClickOutSide = (event: MouseEvent) => {
      const target = event.target as Node;
      if (_wrapper.current?.contains(target) || _list.current?.contains(target)) return;
      setOpen(false);
    };

    const handleKeys = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      focusTrigger();
    };

    const handleResizeEvent = () => setOpen(false);

    window.addEventListener("resize", handleResizeEvent);
    document.addEventListener("click", handleClickOutSide);
    document.addEventListener("keydown", handleKeys);

    return () => {
      window.removeEventListener("resize", handleResizeEvent);
      document.removeEventListener("click", handleClickOutSide);
      document.removeEventListener("keydown", handleKeys);
    };
  }, [open]);

  return (
    <div ref={_wrapper} className={_splitClassName.join(" ")}>
      <Button
        {...attributes}
        className="split-main"
        variant={variant}
        color={color}
        size={size}
        border={border}
        icon={icon}
        upperCase={upperCase}
        loading={loading}
        spinner={spinner}
        disabled={disabled}
        align={align}
        onClick={(event) => {
          setOpen(false);
          onClick?.(event);
        }}
      >
        {_label}
      </Button>

      <Button
        className="split-trigger"
        variant={variant}
        color={color}
        size={size}
        border={border}
        disabled={disabled || loading}
        shape="square"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        icon={{ element: <Icon icon="ChevronDown" size={20} /> }}
        onClick={() => setOpen((prev) => !prev)}
      />

      {open &&
        ReactDOM.createPortal(
          <div ref={_list} id={menuId} className="har-action-buttons" role="menu" onKeyDown={handleMenuKeyDown}>
            {renderChildren()}
          </div>,
          document.body,
        )}
    </div>
  );
};

ButtonSplit.displayName = "Button.Split";

export default ButtonSplit;
