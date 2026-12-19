"use client";

import React, { useId, useLayoutEffect, useRef, useState } from "react";
import ReactDOM from "react-dom";
import IProps from "./IProps";
import "../../../../assets/css/components/form/button-action/styles.css";
import IButtonProps from "../IProps";
import Button from "../Button";
import { Icon } from "../../../icons";
import { menuPosition, nextMenuIndex } from "./helpers";

// Caner: menü tetikleyicinin 6px altında (ya da üstünde) açılır.
const MENU_GAP = 6;

const ButtonAction: React.FC<IProps> = ({
  children,
  title,
  variant = "outlined",
  _color = "gray",
  _icon,
  ...actionProps
}) => {
  // refs
  const _wrapper = useRef<HTMLDivElement>(null);
  const _trigger = useRef<HTMLDivElement>(null);
  const _list = useRef<HTMLDivElement>(null);

  // states
  const [open, setOpen] = useState<boolean>(false);

  // hooks
  const menuId = useId();

  // methods
  const getItems = () =>
    Array.from(_list.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)') ?? []);

  const focusTrigger = () => _trigger.current?.querySelector<HTMLButtonElement>("button")?.focus();

  const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const items = getItems();
    const next = nextMenuIndex(items.indexOf(document.activeElement as HTMLButtonElement), items.length, event.key);
    if (next === null) return;

    event.preventDefault();
    items[next]?.focus();
  };

  const handlePosition = () => {
    if (!_trigger.current || !_list.current) return;

    const position = menuPosition(
      _trigger.current.getBoundingClientRect(),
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
    return React.Children.map(children, (child) => {
      if (!React.isValidElement<IButtonProps>(child)) return child;

      return React.cloneElement(child, {
        color: "gray",
        ...actionProps,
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
    <div ref={_wrapper} className="har-button-action">
      <div ref={_trigger}>
        <Button
          variant={variant}
          color={_color}
          icon={_icon ? { ..._icon } : { element: <Icon icon="DotsThree" size={20} /> }}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
          {...(!title && { shape: "square" })}
          onClick={() => setOpen((prev) => !prev)}
        >
          {title && title}
        </Button>
      </div>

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

ButtonAction.displayName = "Button.Action";

export default ButtonAction;
