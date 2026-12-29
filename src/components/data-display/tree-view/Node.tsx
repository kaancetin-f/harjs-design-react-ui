"use client";

import React, { useId, useState } from "react";
import type Props from "./Props";
import type { TreeViewSize } from "./Props";
import type { Color } from "../../../libs/infrastructure/types";
import { Icon } from "../../icons";
import Button from "../../form/button";
import Checkbox from "../../form/checkbox";
import Spinner from "../../feedback/spinner";
import type { TreeViewKey, TreeViewNode, TreeViewSummary } from "./helpers";

/** Bütün düğümlerin paylaştığı durum ve işleyiciler. */
export interface ITreeViewShared<T extends object> {
  renderItem: Props<T>["renderItem"];
  size: TreeViewSize;
  color: Color;
  disabled: boolean;
  checkbox: boolean;
  animation: boolean;
  icons: NonNullable<Props<T>["config"]>["icons"];
  /** Ağaçta grup varsa uç öğeler de ok genişliği kadar içeride başlar. */
  hasGroup: boolean;
  tabbableKey?: TreeViewKey;
  selected: ReadonlySet<TreeViewKey>;
  summaries: ReadonlyMap<TreeViewKey, TreeViewSummary>;
  status: ReadonlyMap<TreeViewKey, "loading" | "error">;
  texts: { groupEmpty: React.ReactNode; loadError: string; retry: string };
  isExpanded: (key: TreeViewKey) => boolean;
  register: (key: TreeViewKey, element: HTMLDivElement | null) => void;
  onClick: (event: React.MouseEvent<HTMLDivElement>, node: TreeViewNode<T>) => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>, node: TreeViewNode<T>) => void;
  onFocus: (key: TreeViewKey) => void;
  onExpand: (node: TreeViewNode<T>) => void;
  onCheck: (node: TreeViewNode<T>) => void;
  onRetry: (node: TreeViewNode<T>) => void;
}

interface INodeProps<T extends object> {
  node: TreeViewNode<T>;
  level: number;
  index: number;
  siblings: number;
  shared: ITreeViewShared<T>;
}

const ICON_SIZE = { xs: 12, sm: 16, md: 16, lg: 20 } as const;
const CHECKBOX_SIZE = { xs: "xs", sm: "xs", md: "sm", lg: "md" } as const;

const Node = <T extends object>({ node, level, index, siblings, shared }: INodeProps<T>) => {
  // variables
  const { icons, checkbox, size } = shared;
  const { key, group } = node;
  const status = shared.status.get(key);
  const loading = status === "loading";
  const failed = status === "error";
  const expanded = group && shared.isExpanded(key);
  // Yüklenmemiş grup, alt öğeleri (ya da hata mesajı) gelene kadar kapalı görünür
  const open = expanded && (!node.lazy || failed);
  const summary = shared.summaries.get(key);
  const isDisabled = shared.disabled || node.disabled;
  const isSelected = checkbox ? summary?.state === "all" : shared.selected.has(key);
  const isPartial = checkbox && summary?.state === "some";

  // refs
  const _itemClassName: string[] = ["item"];
  if (open) _itemClassName.push("is-expanded");
  if (isDisabled) _itemClassName.push("is-disabled");

  // states
  const [openedOnMount] = useState(open);
  const [mounted, setMounted] = useState(open);
  // Kapanma animasyonu için bir kez açılan grubun içeriği DOM'da kalır
  if (open && !mounted) setMounted(true);

  // hooks
  const subitemsId = useId();

  // refs
  const _subitemsClassName: string[] = ["subitems"];
  if (open) _subitemsClassName.push("is-open");
  // İlk render'da zaten açık olan grup animasyonsuz görünür
  if (shared.animation && !openedOnMount) _subitemsClassName.push("is-entering");

  // variables
  const hasSubitems = open || (shared.animation && mounted);

  // methods
  const handleExpand = (event: React.MouseEvent<HTMLSpanElement>) => {
    event.stopPropagation();
    shared.onExpand(node);
  };

  const handleCheck = (event: React.MouseEvent<HTMLSpanElement>) => {
    event.stopPropagation();
    shared.onCheck(node);
  };

  const renderExpander = () => {
    if (loading) return <Spinner size="xs" label="" />;
    if (open && icons?.collapse) return icons.collapse;

    return icons?.expand ?? <Icon icon="CaretRight" size={ICON_SIZE[size]} />;
  };

  return (
    <div className="node" role="none" style={{ "--_level": level } as React.CSSProperties}>
      <div
        ref={(element) => shared.register(key, element)}
        className={_itemClassName.join(" ")}
        role="treeitem"
        aria-level={level + 1}
        aria-posinset={index + 1}
        aria-setsize={siblings}
        aria-expanded={group ? open : undefined}
        aria-owns={open ? subitemsId : undefined}
        aria-busy={loading || undefined}
        aria-checked={checkbox ? (isPartial ? "mixed" : isSelected) : undefined}
        aria-selected={checkbox ? undefined : isSelected}
        aria-disabled={isDisabled || undefined}
        tabIndex={key === shared.tabbableKey ? 0 : -1}
        onClick={(event) => shared.onClick(event, node)}
        onFocus={() => shared.onFocus(key)}
        onKeyDown={(event) => shared.onKeyDown(event, node)}
      >
        {group ? (
          <span
            className={["expander", icons?.collapse || loading ? undefined : "is-rotating"].filter(Boolean).join(" ")}
            aria-hidden
            onClick={handleExpand}
          >
            {renderExpander()}
          </span>
        ) : shared.hasGroup ? (
          <span className="expander-space" aria-hidden />
        ) : null}

        {/* Durumu satırın kendisi (aria-checked) bildirir; checkbox yalnız görünümdür */}
        {checkbox ? (
          <span className="check" aria-hidden onClick={handleCheck}>
            <Checkbox
              size={CHECKBOX_SIZE[size]}
              color={shared.color}
              checked={isSelected}
              indeterminate={isPartial}
              disabled={isDisabled}
              tabIndex={-1}
              readOnly
            />
          </span>
        ) : null}

        <div className="content">
          {shared.renderItem(node.item, {
            index,
            level,
            group,
            expanded: open,
            loading,
            disabled: isDisabled,
            selected: isSelected,
            indeterminate: isPartial,
            selectedCount: summary?.selected ?? 0,
            totalCount: summary?.total ?? 0,
            parents: node.parents,
          })}
        </div>
      </div>

      {hasSubitems ? (
        <div id={subitemsId} className={_subitemsClassName.join(" ")} role="group">
          <div className="subitems-body" role="none">
            {node.children.map((child, childIndex) => (
              <Node
                key={child.key}
                node={child}
                level={level + 1}
                index={childIndex}
                siblings={node.children.length}
                shared={shared}
              />
            ))}

            {failed ? (
              <div className="message is-error">
                {shared.texts.loadError}
                <Button variant="borderless" color="red" size="xs" onClick={() => shared.onRetry(node)}>
                  {shared.texts.retry}
                </Button>
              </div>
            ) : node.children.length === 0 && !node.lazy ? (
              <div className="message">{shared.texts.groupEmpty}</div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
};

Node.displayName = "TreeView.Node";
export default Node;
