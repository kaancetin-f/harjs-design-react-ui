import React from "react";
import type IProps from "./IProps";
import { Icon } from "../../icons";
import Checkbox from "../../form/checkbox";
import { getSelectionSummary } from "./helpers";
import type { TransferListKey, TransferListRow, TransferListSide } from "./helpers";

interface IItemProps<T extends object> {
  row: TransferListRow<T>;
  side: TransferListSide;
  selected: ReadonlySet<TransferListKey>;
  renderItem: IProps<T>["renderItem"];
  icons: NonNullable<IProps<T>["config"]>["icons"];
  checkbox: boolean;
  counter: boolean;
  /** Panelde grup varsa yapraklar da ok genişliği kadar içeride başlar. */
  indent: boolean;
  disabled: boolean;
  tabbable: boolean;
  onToggle: () => void;
  onExpand: () => void;
  onFocus: () => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => void;
}

// Kullanıcının render ettiği düğme, bağlantı gibi öğeler satırı seçmeden kendi işini yapar.
const INTERACTIVE = "a, button, input, select, textarea, label, [role='button']";

const Item = <T extends object>({
  row,
  side,
  selected,
  renderItem,
  icons,
  checkbox,
  counter,
  indent,
  disabled,
  tabbable,
  onToggle,
  onExpand,
  onFocus,
  onKeyDown,
}: IItemProps<T>) => {
  // variables
  const { node, level, index, siblings, expanded } = row;
  const summary = getSelectionSummary([node], selected);
  const isDisabled = disabled || summary.enabled === 0;
  const isSelected = summary.state === "all";
  const isPartial = summary.state === "some";
  const expandIcon = icons?.expand ?? <Icon icon="CaretRight" size={16} />;

  // refs
  const _itemClassName: string[] = ["item"];
  if (node.group) _itemClassName.push("is-group");
  if (expanded) _itemClassName.push("is-expanded");
  if (isSelected) _itemClassName.push("is-selected");
  if (isDisabled) _itemClassName.push("is-disabled");

  // methods
  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const interactive = (event.target as Element).closest(INTERACTIVE);
    if (interactive && event.currentTarget.contains(interactive)) return;

    onToggle();
  };

  const handleExpand = (event: React.MouseEvent<HTMLSpanElement>) => {
    event.stopPropagation();
    onExpand();
  };

  return (
    <div
      className={_itemClassName.join(" ")}
      role="treeitem"
      data-key={String(node.key)}
      aria-level={level + 1}
      aria-posinset={index + 1}
      aria-setsize={siblings}
      aria-expanded={node.group ? expanded : undefined}
      aria-checked={checkbox ? (isPartial ? "mixed" : isSelected) : undefined}
      aria-selected={checkbox ? undefined : isSelected}
      aria-disabled={isDisabled || undefined}
      tabIndex={tabbable ? 0 : -1}
      style={{ "--_level": level } as React.CSSProperties}
      onClick={handleClick}
      onFocus={onFocus}
      onKeyDown={onKeyDown}
    >
      {node.group ? (
        <span
          className={["expander", icons?.collapse ? undefined : "is-rotating"].filter(Boolean).join(" ")}
          aria-hidden
          onClick={handleExpand}
        >
          {expanded && icons?.collapse ? icons.collapse : expandIcon}
        </span>
      ) : indent ? (
        <span className="expander-space" aria-hidden />
      ) : null}

      {/* Durumu satırın kendisi (aria-checked) bildirir; checkbox yalnız görünümdür, tıklamayı satır karşılar */}
      {checkbox ? (
        <span className="check" aria-hidden>
          <Checkbox checked={isSelected} indeterminate={isPartial} disabled={isDisabled} tabIndex={-1} readOnly />
        </span>
      ) : null}

      <div className="content">
        {renderItem(node.item, {
          index,
          side,
          level,
          group: node.group,
          expanded,
          disabled: isDisabled,
          selected: isSelected,
          indeterminate: isPartial,
          selectedCount: summary.selected,
          totalCount: summary.total,
          parents: node.parents,
        })}
      </div>

      {node.group && counter ? (
        <span className="counter">
          {summary.selected}/{summary.total}
        </span>
      ) : null}
    </div>
  );
};

Item.displayName = "TransferList.Item";
export default Item;
