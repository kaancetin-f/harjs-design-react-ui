"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import type IProps from "./IProps";
import type { TransferListActionName } from "./IProps";
import "../../../assets/css/components/data-display/transfer-list/styles.css";
import Button from "../../form/button";
import { Icon } from "../../icons";
import Panel from "./Panel";
import { buildTree, getActiveSelection, getEnabledKeys, getSideNodes, toggleKeys, toItems, transferKeys } from "./helpers";
import type { TransferListDirection, TransferListKey, TransferListSide } from "./helpers";
import useTranslation from "../../../libs/core/application/hooks/useTranslation";
import ITransferListLocale from "../../../libs/core/application/locales/transfer-list/ITransferListLocale";
import TransferListTR from "../../../libs/core/application/locales/transfer-list/tr";
import TransferListEN from "../../../libs/core/application/locales/transfer-list/en";

const ACTIONS = [
  { name: "moveRight", direction: "right", all: false, icon: "CaretRight", label: "TransferList.Action.MoveRight" },
  {
    name: "moveAllRight",
    direction: "right",
    all: true,
    icon: "CaretDoubleRight",
    label: "TransferList.Action.MoveAllRight",
  },
  { name: "moveLeft", direction: "left", all: false, icon: "CaretLeft", label: "TransferList.Action.MoveLeft" },
  {
    name: "moveAllLeft",
    direction: "left",
    all: true,
    icon: "CaretDoubleLeft",
    label: "TransferList.Action.MoveAllLeft",
  },
] as const satisfies readonly { name: TransferListActionName; [key: string]: unknown }[];

const SIDES = ["source", "target"] as const;

const EMPTY_SELECTION: Record<TransferListSide, ReadonlySet<TransferListKey>> = {
  source: new Set(),
  target: new Set(),
};

const TransferList = <T extends object>({
  data,
  itemKey,
  renderItem,
  value,
  defaultValue = [],
  onChange,
  searchText,
  itemDisabled,
  disabled = false,
  config,
  className,
  style,
  ...attributes
}: IProps<T>) => {
  // refs
  const _transferList = useRef<HTMLDivElement>(null);
  const _movedFrom = useRef<TransferListSide | null>(null);
  const _transferListClassName: string[] = ["har-transfer-list"];
  if (disabled) _transferListClassName.push("is-disabled");
  if (className) _transferListClassName.push(className);

  // states
  const [uncontrolled, setUncontrolled] = useState<TransferListKey[]>(defaultValue);
  const [selection, setSelection] = useState(EMPTY_SELECTION);
  const [announcement, setAnnouncement] = useState({ id: 0, text: "" });

  // hooks
  const { t } = useTranslation<ITransferListLocale>(String(config?.locale ?? "tr"), {
    tr: { ...TransferListTR },
    en: { ...TransferListEN },
  });
  const current = value ?? uncontrolled;
  const mode = config?.transferMode ?? "tree";
  const tree = useMemo(() => buildTree(data, itemKey, itemDisabled), [data, itemKey, itemDisabled]);
  const nodes = useMemo(() => {
    const keys = new Set(current);
    return { source: getSideNodes(tree, keys, "source", mode), target: getSideNodes(tree, keys, "target", mode) };
  }, [tree, current, mode]);

  // methods
  const getMovable = (direction: TransferListDirection, all: boolean) => {
    const side = direction === "right" ? "source" : "target";
    return all ? getEnabledKeys(nodes[side]) : getActiveSelection(nodes[side], selection[side]);
  };

  const handleToggle = (side: TransferListSide, keys: TransferListKey[]) =>
    setSelection((previous) => ({ ...previous, [side]: toggleKeys(previous[side], keys) }));

  const handleMove = (direction: TransferListDirection, all: boolean) => {
    const moved = getMovable(direction, all);
    if (disabled || moved.length === 0) return;

    const next = transferKeys(current, moved, direction);
    const side = direction === "right" ? "source" : "target";

    _movedFrom.current = side;
    if (value === undefined) setUncontrolled(next);
    setSelection((previous) => ({ ...previous, [side]: new Set<TransferListKey>() }));
    setAnnouncement((previous) => ({
      id: previous.id + 1,
      text: t(direction === "right" ? "TransferList.Announce.Right" : "TransferList.Announce.Left", moved.length),
    }));
    onChange?.(next, {
      direction,
      moved,
      items: toItems(getSideNodes(tree, new Set(next), "target", mode)),
    });
  };

  // useEffects
  // Taşıma sonrası düğme devre dışı kalınca odak kaybolur; klavye kullanıcısı aynı listeden (boşaldıysa karşısından) sürdürür
  useEffect(() => {
    const from = _movedFrom.current;
    const root = _transferList.current;
    if (!from || !root) return;
    _movedFrom.current = null;

    const active = document.activeElement;
    if (active && active !== document.body && !active.matches(":disabled")) return;

    const row =
      root.querySelector<HTMLElement>(`.panel.is-${from} [role="treeitem"][tabindex="0"]`) ??
      root.querySelector<HTMLElement>('[role="treeitem"][tabindex="0"]');
    row?.focus({ preventScroll: true });
  }, [announcement]);

  // variables
  const [sourcePanel, targetPanel] = SIDES.map((side) => (
    <Panel
      key={side}
      side={side}
      nodes={nodes[side]}
      selected={selection[side]}
      t={t}
      onToggle={(keys) => handleToggle(side, keys)}
      renderItem={renderItem}
      searchText={searchText}
      config={config}
      disabled={disabled}
    />
  ));

  const buttons = ACTIONS.filter(({ name }) => config?.action?.[name] !== false).map(({ name, direction, all, icon, label }) => {
    const option = config?.action?.[name];
    const { label: customLabel, ...appearance } = typeof option === "object" ? option : {};

    return (
      <Button
        key={name}
        variant="outlined"
        color="gray"
        border={{ radius: "8" }}
        {...appearance}
        shape="square"
        icon={{ element: config?.icons?.[name] ?? <Icon icon={icon} size={16} /> }}
        aria-label={customLabel ?? t(label)}
        disabled={disabled || getMovable(direction, all).length === 0}
        onClick={() => handleMove(direction, all)}
      />
    );
  });

  return (
    <div {...attributes} ref={_transferList} className={_transferListClassName.join(" ")} style={style}>
      <div className="layout">
        {sourcePanel}
        {buttons.length > 0 ? <div className="actions">{buttons}</div> : null}
        {targetPanel}
      </div>

      <div className="sr-only" aria-live="polite">
        <span key={announcement.id}>{announcement.text}</span>
      </div>
    </div>
  );
};

TransferList.displayName = "TransferList";
export default TransferList;
