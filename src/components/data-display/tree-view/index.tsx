"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import type Props from "./Props";
import "../../../assets/css/components/data-display/tree-view/styles.css";
import Button from "../../form/button";
import SearchField from "../../form/search-field";
import Node from "./Node";
import {
  buildTree,
  collectLeaves,
  findByPrefix,
  flattenNodes,
  flattenRows,
  getCheckedLeaves,
  getExpandableKeys,
  getRangeKeys,
  searchTree,
  summarizeTree,
  toggleChecked,
  toggleKeys,
} from "./helpers";
import type { TreeViewKey, TreeViewNode } from "./helpers";
import { getDefaultSearchText, normalizeText } from "../../../libs/infrastructure/shared/SEARCH";
import Utils from "../../../libs/infrastructure/shared/Utils";
import useTranslation from "../../../libs/core/application/hooks/useTranslation";
import ITreeViewLocale from "../../../libs/core/application/locales/tree-view/ITreeViewLocale";
import TreeViewTR from "../../../libs/core/application/locales/tree-view/tr";
import TreeViewEN from "../../../libs/core/application/locales/tree-view/en";

// Kullanıcının render ettiği düğme gibi öğeler satırı seçmeden kendi işini yapar.
const INTERACTIVE = "button, input, select, textarea, label, [role='button']";
const LINK = "a[href]";

// Yazarak arama bu süre (ms) boyunca harf gelmezse baştan başlar.
const TYPEAHEAD_RESET = 500;

const EMPTY_KEYS: ReadonlySet<TreeViewKey> = new Set();

const toKeys = (value: TreeViewKey | TreeViewKey[] | null | undefined): TreeViewKey[] =>
  Array.isArray(value) ? value : value === null || value === undefined ? [] : [value];

const flipKey = (keys: ReadonlySet<TreeViewKey>, key: TreeViewKey) => new Set(toggleKeys(keys, [key]));

const TreeView = <T extends object>(props: Props<T>) => {
  const {
    data,
    itemKey,
    renderItem,
    variant = "surface",
    color = "primary",
    border = { radius: "6" },
    size = "md",
    multiple = false,
    value,
    defaultValue,
    // Çağrısı tekli/çoklu ayrımı için props üzerinden yapılır; burada yalnız DOM'a geçmesi engellenir
    onChange: ignoredOnChange,
    expanded,
    defaultExpanded = false,
    onExpand,
    itemLazy,
    loadItems,
    itemDisabled,
    searchText,
    disabled = false,
    config,
    className,
    style,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    ...attributes
  } = props;

  // variables
  const checkbox = multiple && Boolean(config?.checkbox);
  const indent = config?.indent ?? true;
  const texts = config?.texts;
  const locale = String(config?.locale ?? "tr");

  // refs
  const _rows = useRef(new Map<TreeViewKey, HTMLDivElement>());
  const _loading = useRef(new Set<TreeViewKey>());
  const _anchor = useRef<TreeViewKey | undefined>(undefined);
  const _typeahead = useRef({ text: "", time: 0 });
  const _treeViewClassName: string[] = [
    "har-tree-view",
    ...Utils.GetClassName(variant, undefined, color, border, size, undefined, undefined),
  ];
  if (indent) _treeViewClassName.push("has-indent");
  if (indent && (config?.guide ?? true)) _treeViewClassName.push("has-guide");
  if (disabled) _treeViewClassName.push("is-disabled");
  if (className) _treeViewClassName.push(className);

  // states
  const [uncontrolled, setUncontrolled] = useState<TreeViewKey[]>(() => toKeys(defaultValue));
  const [uncontrolledExpanded, setUncontrolledExpanded] = useState<TreeViewKey[]>(() => {
    if (Array.isArray(defaultExpanded)) return defaultExpanded;
    return defaultExpanded ? getExpandableKeys(buildTree(data, { getKey: itemKey })) : [];
  });
  const [activeKey, setActiveKey] = useState<TreeViewKey | undefined>(undefined);
  const [announcement, setAnnouncement] = useState({ id: 0, text: "" });
  // states -> Search; aramada çevrilen gruplar ayrı tutulur ki arama bitince eski görünüm dönsün
  const [search, setSearch] = useState("");
  const [searchToggled, setSearchToggled] = useState(EMPTY_KEYS);
  // states -> Lazy
  const [loaded, setLoaded] = useState<ReadonlyMap<TreeViewKey, T[]>>(new Map());
  const [status, setStatus] = useState<ReadonlyMap<TreeViewKey, "loading" | "error">>(new Map());

  // hooks
  const { t } = useTranslation<ITreeViewLocale>(locale, {
    tr: { ...TreeViewTR },
    en: { ...TreeViewEN },
  });
  const titleId = useId();
  const tree = useMemo(
    () =>
      buildTree(data, {
        getKey: itemKey,
        isDisabled: itemDisabled,
        isLazy: loadItems ? itemLazy : undefined,
        loaded,
      }),
    [data, itemKey, itemDisabled, itemLazy, loadItems, loaded],
  );
  const searching = Boolean(config?.search) && search.trim().length > 0;
  const result = useMemo(() => {
    if (!searching) return { nodes: tree, opened: EMPTY_KEYS };

    const needle = normalizeText(search.trim(), locale);
    return searchTree(tree, ({ item, key }) =>
      normalizeText(searchText?.(item) ?? (getDefaultSearchText(item, key) || String(key)), locale).includes(needle),
    );
  }, [tree, searching, search, searchText, locale]);

  // variables
  const selectedKeys = value === undefined ? uncontrolled : toKeys(value);
  const selected = new Set(selectedKeys);
  const summaries = summarizeTree(result.nodes, checkbox ? getCheckedLeaves(tree, selected) : selected);
  const expandedKeys = new Set(expanded ?? uncontrolledExpanded);
  const isExpanded = (key: TreeViewKey) =>
    searching ? result.opened.has(key) !== searchToggled.has(key) : expandedKeys.has(key);
  const rows = flattenRows(result.nodes, isExpanded);
  const expandable = getExpandableKeys(result.nodes);
  const allExpanded = expandable.length > 0 && expandable.every(isExpanded);
  // Tab ile ağaca tek durakta girilir: son odaklanan satır, yoksa seçili satır, yoksa ilk satır
  const tabbableKey = (
    rows.find((row) => row.node.key === activeKey) ??
    rows.find((row) => !checkbox && selected.has(row.node.key)) ??
    rows[0]
  )?.node.key;
  const hasTitle = config?.title !== undefined && config.title !== null;
  const searchPlaceholder = texts?.search ?? t("TreeView.Search");

  // methods
  const announce = (text: string) => setAnnouncement((previous) => ({ id: previous.id + 1, text }));

  const commit = (next: TreeViewKey[]) => {
    if (value === undefined) setUncontrolled(next);

    const items = new Map(flattenNodes(tree).map((node) => [node.key, node.item]));
    if (props.multiple) {
      props.onChange?.(
        next,
        next.flatMap((key) => items.get(key) ?? []),
      );
      return;
    }

    const item = items.get(next[0]);
    if (item) props.onChange?.(next[0], item);
  };

  const commitExpanded = (next: TreeViewKey[]) => {
    if (expanded === undefined) setUncontrolledExpanded(next);
    onExpand?.(next);
  };

  const clearStatus = (key: TreeViewKey) =>
    setStatus((previous) => {
      const next = new Map(previous);
      next.delete(key);
      return next;
    });

  const handleSelect = (node: TreeViewNode<T>, mode: "replace" | "toggle" | "range" = "replace") => {
    if (disabled || node.disabled) return;

    if (!multiple) {
      if (!selected.has(node.key)) commit([node.key]);
      return;
    }

    if (mode === "range") {
      commit(getRangeKeys(rows, _anchor.current ?? node.key, node.key));
      return;
    }

    _anchor.current = node.key;
    commit(mode === "toggle" ? toggleKeys(selectedKeys, [node.key]) : [node.key]);
  };

  const handleCheck = (node: TreeViewNode<T>) => {
    if (disabled || collectLeaves([node]).every((leaf) => leaf.disabled)) return;
    commit(toggleChecked(tree, selected, node));
  };

  const handleSelectAll = () => {
    if (disabled) return;

    const nodes = checkbox ? collectLeaves(result.nodes) : rows.map((row) => row.node);
    commit([...new Set([...selectedKeys, ...nodes.filter((node) => !node.disabled).map((node) => node.key)])]);
  };

  const handleExpand = (node: TreeViewNode<T>) => {
    // Hatayla kalan grup kapatılıp açıldığında yeniden yüklenir
    if (status.get(node.key) === "error") clearStatus(node.key);

    if (searching) setSearchToggled((previous) => flipKey(previous, node.key));
    else commitExpanded(toggleKeys(expandedKeys, [node.key]));
  };

  const handleExpandAll = () => {
    if (searching) {
      setSearchToggled(new Set(expandable.filter((key) => result.opened.has(key) === allExpanded)));
      return;
    }

    const others = [...expandedKeys].filter((key) => !expandable.includes(key));
    commitExpanded(allExpanded ? others : [...others, ...expandable]);
  };

  const handleSearch = (text: string) => {
    setSearch(text);
    setSearchToggled(EMPTY_KEYS);
  };

  const handleLoad = async (node: TreeViewNode<T>) => {
    if (!loadItems || _loading.current.has(node.key)) return;

    _loading.current.add(node.key);
    setStatus((previous) => new Map(previous).set(node.key, "loading"));

    try {
      const items = await loadItems(node.item);
      setLoaded((previous) => new Map(previous).set(node.key, items));
      clearStatus(node.key);
      announce(t("TreeView.Announce.Loaded", items.length));
    } catch {
      setStatus((previous) => new Map(previous).set(node.key, "error"));
      announce(texts?.loadError ?? t("TreeView.Load.Error"));
    } finally {
      _loading.current.delete(node.key);
    }
  };

  const handleClick = (event: React.MouseEvent<HTMLDivElement>, node: TreeViewNode<T>) => {
    const row = event.currentTarget;
    const target = event.target as Element;
    const interactive = target.closest(INTERACTIVE);
    if (interactive && row.contains(interactive)) return;

    if (target.closest(LINK)) {
      // Bağlantı satırın kendisi sayılır; odak satırda kalır ki ok tuşları çalışmaya devam etsin
      row.focus({ preventScroll: true });
      if (checkbox) return;
    }

    const modified = event.ctrlKey || event.metaKey || event.shiftKey;
    const expands = node.group && (config?.expandOn ?? "row") === "row";

    if (checkbox) {
      if (expands) handleExpand(node);
      else handleCheck(node);
      return;
    }

    handleSelect(node, event.shiftKey ? "range" : modified ? "toggle" : "replace");
    if (expands && !(multiple && modified)) handleExpand(node);
  };

  const focusRow = (index: number) => {
    const row = rows[index];
    if (row) _rows.current.get(row.node.key)?.focus();
    return row;
  };

  const handleTypeahead = (character: string, time: number, index: number) => {
    const previous = time - _typeahead.current.time < TYPEAHEAD_RESET ? _typeahead.current.text : "";
    const letter = normalizeText(character, locale);
    // Aynı harfe arka arkaya basmak eşleşmeler arasında dolaşır
    const text = previous === letter ? letter : previous + letter;
    _typeahead.current = { text, time };

    focusRow(
      findByPrefix(
        rows.map(({ node }) =>
          normalizeText(_rows.current.get(node.key)?.querySelector(".content")?.textContent?.trim() ?? "", locale),
        ),
        index,
        text,
      ),
    );
  };

  const handleMove = (event: React.KeyboardEvent<HTMLDivElement>, node: TreeViewNode<T>, index: number) => {
    const row = focusRow(index);
    if (!row || !event.shiftKey || !multiple || checkbox) return;

    _anchor.current ??= node.key;
    handleSelect(row.node, "range");
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>, node: TreeViewNode<T>) => {
    // Satır içindeki özel bir input ya da düğmenin tuşlarına karışma
    if (event.target !== event.currentTarget || event.altKey) return;

    if (event.ctrlKey || event.metaKey) {
      if (!multiple || event.key.toLowerCase() !== "a") return;
      event.preventDefault();
      handleSelectAll();
      return;
    }

    const index = rows.findIndex((row) => row.node.key === node.key);
    if (index === -1) return;
    const { expanded: isOpen, parentKey } = rows[index];
    const link = event.currentTarget.querySelector<HTMLElement>(LINK);

    switch (event.key) {
      case "ArrowDown":
        handleMove(event, node, index + 1);
        break;
      case "ArrowUp":
        handleMove(event, node, index - 1);
        break;
      case "Home":
        focusRow(0);
        break;
      case "End":
        focusRow(rows.length - 1);
        break;
      case "ArrowRight":
        if (node.group && !isOpen) handleExpand(node);
        else if (isOpen && node.children.length > 0) focusRow(index + 1);
        break;
      case "ArrowLeft":
        if (isOpen) handleExpand(node);
        else if (parentKey !== undefined) focusRow(rows.findIndex((row) => row.node.key === parentKey));
        break;
      case "Enter":
        if (link) {
          link.click();
        } else if (checkbox) {
          if (node.group) handleExpand(node);
          else handleCheck(node);
        } else {
          handleSelect(node);
          if (node.group) handleExpand(node);
        }
        break;
      case " ":
        if (checkbox) handleCheck(node);
        else handleSelect(node, event.shiftKey ? "range" : "toggle");
        break;
      default:
        if (event.key.length !== 1) return;
        handleTypeahead(event.key, event.timeStamp, index);
    }

    event.preventDefault();
  };

  // useEffects
  // Açık olup alt öğeleri henüz gelmemiş grupları yükler; controlled `expanded` ve `defaultExpanded` ile
  // açılanlar da buradan geçer. Her render'da bakılır, süren ve hatalı yüklemeler `status` ile elenir.
  useEffect(() => {
    rows
      .filter(({ node, expanded: isOpen }) => isOpen && node.lazy && !status.has(node.key))
      .forEach(({ node }) => void handleLoad(node));
  });

  return (
    <div {...attributes} className={_treeViewClassName.join(" ")} style={style}>
      {hasTitle || config?.expandAll ? (
        <div className="header">
          {hasTitle ? (
            <div className="title" id={titleId}>
              {config?.title}
            </div>
          ) : null}
          {config?.expandAll ? (
            <Button
              variant="borderless"
              color="gray"
              size="sm"
              border={{ radius: "8" }}
              {...(typeof config.expandAll === "object" ? config.expandAll : {})}
              disabled={expandable.length === 0}
              onClick={handleExpandAll}
            >
              {allExpanded
                ? (texts?.collapseAll ?? t("TreeView.CollapseAll"))
                : (texts?.expandAll ?? t("TreeView.ExpandAll"))}
            </Button>
          ) : null}
        </div>
      ) : null}

      {config?.search ? (
        <SearchField
          size="sm"
          value={search}
          onChange={handleSearch}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          icon={config.icons?.search}
          disabled={disabled}
          config={{ locale: config.locale }}
        />
      ) : null}

      {rows.length > 0 ? (
        <div
          className="tree"
          role="tree"
          aria-label={ariaLabel ?? (hasTitle || ariaLabelledby ? undefined : t("TreeView.Label"))}
          aria-labelledby={ariaLabelledby ?? (hasTitle && !ariaLabel ? titleId : undefined)}
          aria-multiselectable={multiple || undefined}
          aria-disabled={disabled || undefined}
        >
          {result.nodes.map((node, index) => (
            <Node
              key={node.key}
              node={node}
              level={0}
              index={index}
              siblings={result.nodes.length}
              shared={{
                renderItem,
                size,
                color,
                disabled,
                checkbox,
                animation: config?.animation ?? true,
                icons: config?.icons,
                hasGroup: result.nodes.some((root) => root.group),
                tabbableKey,
                selected,
                summaries,
                status,
                texts: {
                  groupEmpty: texts?.groupEmpty ?? t("TreeView.Group.Empty"),
                  loadError: texts?.loadError ?? t("TreeView.Load.Error"),
                  retry: texts?.retry ?? t("TreeView.Load.Retry"),
                },
                isExpanded,
                register: (key, element) => {
                  if (element) _rows.current.set(key, element);
                  else _rows.current.delete(key);
                },
                onClick: handleClick,
                onKeyDown: handleKeyDown,
                onFocus: setActiveKey,
                onExpand: handleExpand,
                onCheck: handleCheck,
                onRetry: (failedNode) => clearStatus(failedNode.key),
              }}
            />
          ))}
        </div>
      ) : (
        <div className="empty">
          {searching && tree.length > 0
            ? (texts?.noResults ?? t("TreeView.NoResults"))
            : (texts?.empty ?? t("TreeView.Empty"))}
        </div>
      )}

      <div className="sr-only" aria-live="polite">
        <span key={announcement.id}>{announcement.text}</span>
      </div>
    </div>
  );
};

TreeView.displayName = "TreeView";
export default TreeView;
