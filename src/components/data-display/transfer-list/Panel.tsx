"use client";

import React, { useId, useMemo, useRef, useState } from "react";
import type IProps from "./IProps";
import Checkbox from "../../form/checkbox";
import SearchField from "../../form/search-field";
import Item from "./Item";
import {
  collectLeaves,
  flattenRows,
  getEnabledKeys,
  getSelectionSummary,
  resolveSide,
  searchTree,
} from "./helpers";
import type { TransferListKey, TransferListNode, TransferListRow, TransferListSide } from "./helpers";
import { getDefaultSearchText, normalizeText } from "../../../libs/infrastructure/shared/SEARCH";
import ITransferListLocale from "../../../libs/core/application/locales/transfer-list/ITransferListLocale";

interface IPanelProps<T extends object> extends Pick<
  IProps<T>,
  "renderItem" | "searchText" | "config" | "disabled"
> {
  side: TransferListSide;
  nodes: TransferListNode<T>[];
  selected: ReadonlySet<TransferListKey>;
  t: (key: keyof ITransferListLocale, ...args: unknown[]) => string;
  onToggle: (keys: TransferListKey[]) => void;
}

const Panel = <T extends object>({
  side,
  nodes,
  selected,
  t,
  onToggle,
  renderItem,
  searchText,
  config,
  disabled = false,
}: IPanelProps<T>) => {
  // refs
  const _list = useRef<HTMLDivElement>(null);
  const _panelClassName: string[] = ["panel", `is-${side}`];

  // states
  const [search, setSearch] = useState("");
  const [activeKey, setActiveKey] = useState<TransferListKey | undefined>(undefined);
  // states -> Varsayılan durumundan çevrilmiş gruplar; aramada ayrı tutulur ki arama bitince eski görünüm dönsün
  const [toggled, setToggled] = useState<ReadonlySet<TransferListKey>>(new Set());
  const [searchToggled, setSearchToggled] = useState<ReadonlySet<TransferListKey>>(new Set());

  // hooks
  const titleId = useId();
  const locale = String(config?.locale ?? "tr");
  const hasSearch = resolveSide(config?.search, side);
  const searching = hasSearch && search.trim().length > 0;
  const result = useMemo(() => {
    if (!searching) return { nodes, opened: new Set<TransferListKey>() };

    const needle = normalizeText(search.trim(), locale);
    return searchTree(nodes, ({ item, key }) =>
      normalizeText(searchText?.(item) ?? getDefaultSearchText(item, key), locale).includes(needle),
    );
  }, [nodes, search, searching, searchText, locale]);

  // variables
  const panel = config?.[side];
  const icons = config?.icons;
  const defaultExpanded = config?.defaultExpanded ?? false;
  const isExpanded = (key: TransferListKey) =>
    searching ? result.opened.has(key) !== searchToggled.has(key) : defaultExpanded !== toggled.has(key);
  const rows = flattenRows(result.nodes, isExpanded);
  const summary = getSelectionSummary(result.nodes, selected);
  const count = collectLeaves(nodes).length;
  const hasCheckbox = resolveSide(config?.checkbox, side);
  const hasGroup = result.nodes.some((node) => node.group);
  // Tab ile listeye tek durakta girilir; son odaklanan satır taşındıysa ilk satıra dönülür
  const tabbableKey = rows.some((row) => row.node.key === activeKey) ? activeKey : rows[0]?.node.key;
  const searchPlaceholder =
    panel?.searchPlaceholder ?? t(side === "source" ? "TransferList.Source.Search" : "TransferList.Target.Search");
  const title =
    typeof panel?.title === "function"
      ? panel.title(count)
      : (panel?.title ??
        (side === "source" ? t("TransferList.Source.Title") : t("TransferList.Target.Title", count)));
  const countLabel =
    panel?.countLabel?.(summary.total) ??
    t(summary.total === 1 ? "TransferList.Count.One" : "TransferList.Count", summary.total);

  // methods
  const handleSearch = (text: string) => {
    setSearch(text);
    setSearchToggled(new Set());
  };

  const handleExpand = (key: TransferListKey) => {
    const flip = (previous: ReadonlySet<TransferListKey>) => {
      const next = new Set(previous);
      if (!next.delete(key)) next.add(key);
      return next;
    };

    if (searching) setSearchToggled(flip);
    else setToggled(flip);
  };

  const handleToggle = (row: TransferListRow<T>) => {
    if (!disabled) onToggle(getEnabledKeys([row.node]));
  };

  const focusRow = (index: number) => {
    const element = _list.current?.children[index];
    if (element instanceof HTMLElement) element.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>, row: TransferListRow<T>, index: number) => {
    // Satır içindeki özel bir input ya da düğmenin tuşlarına karışma
    if (event.target !== event.currentTarget) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const { node, expanded, parentKey } = row;

    switch (event.key) {
      case "ArrowDown":
        focusRow(index + 1);
        break;
      case "ArrowUp":
        focusRow(index - 1);
        break;
      case "Home":
        focusRow(0);
        break;
      case "End":
        focusRow(rows.length - 1);
        break;
      case "ArrowRight":
        if (node.group && !expanded) handleExpand(node.key);
        else if (expanded) focusRow(index + 1);
        break;
      case "ArrowLeft":
        if (expanded) handleExpand(node.key);
        else if (parentKey !== undefined) focusRow(rows.findIndex((other) => other.node.key === parentKey));
        break;
      case "Enter":
        if (node.group) handleExpand(node.key);
        else handleToggle(row);
        break;
      case " ":
        handleToggle(row);
        break;
      default:
        return;
    }

    event.preventDefault();
  };

  return (
    <div className={_panelClassName.join(" ")} role="group" aria-labelledby={titleId}>
      <div className="title" id={titleId}>
        {title}
      </div>

      {hasSearch ? (
        <SearchField
          size="sm"
          value={search}
          onChange={handleSearch}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          icon={icons?.search}
          disabled={disabled}
          config={{ locale: config?.locale }}
        />
      ) : null}

      {rows.length > 0 && resolveSide(config?.selectAll, side) ? (
        <div className="select-all">
          <Checkbox
            label={panel?.selectAllLabel ?? t("TransferList.SelectAll")}
            checked={summary.state === "all"}
            indeterminate={summary.state === "some"}
            disabled={disabled || summary.enabled === 0}
            onChange={() => onToggle(getEnabledKeys(result.nodes))}
          />
          <span className="count">{countLabel}</span>
        </div>
      ) : null}

      {rows.length > 0 ? (
        <div
          ref={_list}
          className="list"
          role="tree"
          aria-labelledby={titleId}
          aria-multiselectable
          aria-disabled={disabled || undefined}
        >
          {rows.map((row, index) => (
            <Item
              key={row.node.key}
              row={row}
              side={side}
              selected={selected}
              renderItem={renderItem}
              icons={icons}
              checkbox={hasCheckbox}
              counter={resolveSide(config?.counter, side)}
              indent={hasGroup}
              disabled={disabled}
              tabbable={row.node.key === tabbableKey}
              onToggle={() => handleToggle(row)}
              onExpand={() => handleExpand(row.node.key)}
              onFocus={() => setActiveKey(row.node.key)}
              onKeyDown={(event) => handleKeyDown(event, row, index)}
            />
          ))}
        </div>
      ) : (
        <div className="empty">
          {searching && nodes.length > 0 ? t("TransferList.NoResults") : (panel?.empty ?? t("TransferList.Empty"))}
        </div>
      )}
    </div>
  );
};

Panel.displayName = "TransferList.Panel";
export default Panel;
