"use client";

import React, { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import ReactDOM from "react-dom";
import IProps from "./IProps";
import { Icons } from "../../../libs/infrastructure/types";
import "../../../assets/css/components/form/text-editor/styles.css";
import Button from "../button";
import Input from "../input";
import Tooltip from "../../feedback/tooltip";
import { Icon } from "../../icons";
import Utils from "../../../libs/infrastructure/shared/Utils";
import useValidationScroll from "../../../libs/core/application/hooks/useValidationScroll";
import useTranslation from "../../../libs/core/application/hooks/useTranslation";
import ITextEditorLocale from "../../../libs/core/application/locales/text-editor/ITextEditorLocale";
import TextEditorTR from "../../../libs/core/application/locales/text-editor/tr";
import TextEditorEN from "../../../libs/core/application/locales/text-editor/en";
import {
  ALIAS_ITEM_HEIGHT,
  ALIAS_PANEL_MIN_WIDTH,
  ALIAS_VISIBLE_COUNT,
  calculateAliasPanelPosition,
  clampEditorHeight,
  DEFAULT_TRIGGER_KEY,
  EDITOR_DEFAULT_HEIGHT,
  EDITOR_MIN_HEIGHT,
  EDITOR_RESIZE_STEP,
  escapeHtml,
  estimateAliasPanelHeight,
  filterAliasItems,
  getAliasWindow,
  getAvatarTone,
  getCharacterCount,
  getDisplayText,
  getInitials,
  getTriggerQuery,
  isEmptyHtml,
  resolveAliasTokenColors,
  resolveTaggedItems,
  resolveTools,
  scrollIndexIntoView,
  splitMatchParts,
  TOOL_BLOCKS,
  TOOL_COMMANDS,
  wrapIndex,
} from "./helpers";
import type { TextEditorAction } from "./helpers";
import { normalizeLinkUrl, sanitizeHtml, sanitizePaste, serializeContent } from "./sanitize";

const CHANGE_DELAY = 500;

const TOOL_ICONS: Record<TextEditorAction, Icons> = {
  undo: "ArrowUUpLeft",
  redo: "ArrowUUpRight",
  heading1: "TextHOne",
  heading2: "TextHTwo",
  heading3: "TextHThree",
  bold: "Bold",
  italic: "Italic",
  underline: "Underline",
  strikethrough: "Strikethrough",
  bulletList: "BulletList",
  numberList: "NumberList",
  quote: "Quotes",
  alignLeft: "TextAlingLeft",
  alignCenter: "TextAlingCenter",
  alignRight: "TextAlingRight",
  link: "LinkSimple",
};

const TOOL_LABELS: Record<TextEditorAction, keyof ITextEditorLocale> = {
  undo: "TextEditor.Undo",
  redo: "TextEditor.Redo",
  heading1: "TextEditor.Heading1",
  heading2: "TextEditor.Heading2",
  heading3: "TextEditor.Heading3",
  bold: "TextEditor.Bold",
  italic: "TextEditor.Italic",
  underline: "TextEditor.Underline",
  strikethrough: "TextEditor.Strikethrough",
  bulletList: "TextEditor.BulletedList",
  numberList: "TextEditor.NumberedList",
  quote: "TextEditor.Quote",
  alignLeft: "TextEditor.AlignLeft",
  alignCenter: "TextEditor.AlignCenter",
  alignRight: "TextEditor.AlignRight",
  link: "TextEditor.Link",
};

const TOOL_SHORTCUTS: Partial<Record<TextEditorAction, string>> = {
  undo: "Z",
  bold: "B",
  italic: "I",
  underline: "U",
  link: "K",
};

const getSelectedElement = (doc: Document) => {
  const node = doc.getSelection()?.anchorNode;
  return node?.nodeType === 1 ? (node as HTMLElement) : (node?.parentElement ?? null);
};

const getTagNames = (doc: Document) =>
  Array.from(doc.body.querySelectorAll("span[data-tag]"), (span) => span.getAttribute("data-tag") ?? "");

const applyIframeTheme = (doc: Document, aliasColor?: string) => {
  if (typeof document === "undefined") return;

  const rootStyles = getComputedStyle(document.documentElement);
  const token = (name: string, fallback: string) => rootStyles.getPropertyValue(name).trim() || fallback;
  const color = token("--color-text-primary", "CanvasText");
  const fontFamily = token("--font-family-interface", "sans-serif");
  const fontSize = token("--font-size-14", "14px");
  const lineHeight = token("--line-height-20", "20px");
  const paddingY = token("--space-12", "12px");
  const paddingX = token("--space-16", "16px");
  const borderColor = token("--color-border-default", "currentColor");
  const secondaryColor = token("--color-text-secondary", color);
  const linkColor = token("--color-text-brand", "LinkText");
  const heading = (size: number, line: number) =>
    `font-size:${token(`--font-size-${size}`, `${size}px`)};line-height:${token(`--line-height-${line}`, `${line}px`)}`;
  const colorScheme = rootStyles.colorScheme?.trim() || "light";
  const aliasToken = resolveAliasTokenColors(aliasColor, (name) => rootStyles.getPropertyValue(name).trim());
  const head = doc.head ?? doc.documentElement.appendChild(doc.createElement("head"));
  let tag = doc.getElementById("har-text-editor-theme") as HTMLStyleElement | null;

  if (!tag) {
    tag = doc.createElement("style");
    tag.id = "har-text-editor-theme";
    head.appendChild(tag);
  }

  // letter-spacing body'ye yazılırsa tarayıcı, yapıştırılan metne satır içi stil olarak basar; öğelere verilir
  tag.textContent = `html{color-scheme:${colorScheme}}html,body{background-color:transparent;color:${color};caret-color:${color};font-family:${fontFamily}}body{margin:0;padding:${paddingY} ${paddingX};font-size:${fontSize};line-height:${lineHeight};overflow-wrap:anywhere}body *{letter-spacing:-0.01em}p{margin:0 0 4px}ul,ol{margin:0;padding-left:20px}h1,h2,h3{margin:0 0 4px;font-weight:600}h1{${heading(24, 32)}}h2{${heading(20, 28)}}h3{${heading(16, 24)}}blockquote{margin:0 0 4px;padding-left:12px;border-left:3px solid ${borderColor};color:${secondaryColor}}a{color:${linkColor};text-decoration:underline}img{max-width:100%;height:auto}span[data-tag]{display:inline;padding:0 .4em;border-radius:4px;background-color:color-mix(in srgb,${aliasToken.accent} 14%,transparent);color:${aliasToken.text};font-weight:600;white-space:nowrap}`;
};

const TextEditor = <T extends object>({
  variant = "outlined",
  color = "gray",
  border = { radius: "4" },
  name,
  value,
  onChange,
  dynamicList,
  placeholder,
  height,
  validation,
  disabled,
  toolbar = true,
  config,
}: IProps<T>) => {
  // refs
  const _container = useRef<HTMLDivElement>(null);
  const _label = useRef<HTMLLabelElement>(null);
  const _harIframe = useRef<HTMLIFrameElement>(null);
  const _onChange = useRef(onChange);
  const _onChangeTimeOut = useRef<ReturnType<typeof setTimeout> | null>(null);
  const _observer = useRef<MutationObserver | null>(null);
  // Dışarıyla paylaşılan son içerik: kendi değişikliğimiz value olarak geri gelince editör yeniden yazılmaz
  const _lastHtml = useRef("");
  const _toolbar = useRef<HTMLDivElement>(null);
  const _linkInput = useRef<HTMLInputElement>(null);
  const _linkRange = useRef<Range | null>(null);
  const _openLink = useRef<() => void>(() => undefined);
  const _disabled = useRef(disabled);
  const _dynamicList = useRef(dynamicList);
  // refs -> Alias Panel
  const _target = useRef<Node | null>(null);
  const _harAliasPanel = useRef<HTMLDivElement>(null);
  const _harAliasList = useRef<HTMLDivElement>(null);
  const _aliasOpen = useRef(false);
  const _aliasQuery = useRef("");
  const _aliasFrame = useRef(0);
  const _aliasScrollFrame = useRef(0);
  const _navigationIndex = useRef(0);
  const _filteredItems = useRef<T[]>([]);
  const _insertAliasItem = useRef<(item: T) => void>(() => undefined);
  const _closeAliasPanel = useRef<() => void>(() => undefined);
  const _syncAliasPanel = useRef<() => void>(() => undefined);
  // refs -> Class names
  const _wrapperClassName: string[] = [
    "har-text-editor-wrapper",
    ...Utils.GetClassName(
      variant,
      undefined,
      !Utils.IsNullOrEmpty(validation?.text) ? "red" : color,
      border,
      undefined,
      undefined,
      undefined,
    ),
  ];
  if (disabled) _wrapperClassName.push("disabled");

  // states
  const [iframe, setIframe] = useState<HTMLIFrameElement | null>(null);
  const [iframeDocument, setIframeDocument] = useState<Document | undefined>(undefined);
  const [editorHeight, setEditorHeight] = useState<number | undefined>(undefined);
  const [characterCount, setCharacterCount] = useState(0);
  // states -> Toolbar
  const [activeTools, setActiveTools] = useState<TextEditorAction[]>([]);
  const [unavailableTools, setUnavailableTools] = useState<TextEditorAction[]>(["undo", "redo"]);
  const [focusedTool, setFocusedTool] = useState<TextEditorAction | null>(null);
  const [link, setLink] = useState<{ url: string; exists: boolean; invalid: boolean } | null>(null);
  // states -> Data
  const [tagged, setTagged] = useState<T[]>([]);
  // states -> Alias Panel
  const [atRect, setAtRect] = useState<DOMRect | null>(null);
  const [filtered, setFiltered] = useState<string | null>(null);
  const [navigationIndex, setNavigationIndex] = useState(0);
  const [aliasScrollTop, setAliasScrollTop] = useState(0);
  const [aliasPos, setAliasPos] = useState<{ top: number; left: number; placement: "top" | "bottom" } | null>(null);
  const [aliasReady, setAliasReady] = useState(false);

  // hooks
  const validationId = useId();
  const { t } = useTranslation<ITextEditorLocale>(String(config?.locale ?? "tr"), {
    tr: { ...TextEditorTR },
    en: { ...TextEditorEN },
  });
  useValidationScroll(_container, validation);

  // variables
  const tools = resolveTools(toolbar);
  const actions = tools.filter((tool): tool is TextEditorAction => tool !== "divider");
  // Araç çubuğu tek Tab durağıdır; araçlar arasında ok tuşlarıyla gezilir
  const tabStop = focusedTool && actions.includes(focusedTool) ? focusedTool : actions[0];
  const label = placeholder || t("TextEditor.Label");
  const counter = config?.counter;
  const maxCharacters = typeof counter === "object" ? counter.max : undefined;
  const isOverLimit = maxCharacters !== undefined && characterCount > maxCharacters;
  const validationText = validation?.text;
  const triggerKey = dynamicList?.triggerKey ?? DEFAULT_TRIGGER_KEY;
  const filteredItems = useMemo(() => {
    if (!dynamicList || filtered == null) return [] as T[];
    return filterAliasItems(dynamicList.render?.items, dynamicList.render?.display, filtered);
  }, [dynamicList, filtered]);
  const aliasWindow = useMemo(
    () => getAliasWindow(filteredItems.length, aliasScrollTop),
    [filteredItems.length, aliasScrollTop],
  );
  const visibleItems = useMemo(() => {
    const list = Array.isArray(filteredItems) ? filteredItems : [];
    return list.slice(aliasWindow.start, aliasWindow.end);
  }, [filteredItems, aliasWindow.start, aliasWindow.end]);

  _dynamicList.current = dynamicList;
  _filteredItems.current = filteredItems;
  _navigationIndex.current = navigationIndex;

  // methods
  // Seçim yoksa komutlar etkisiz kalır; imleç içeriğin sonuna konur
  const ensureSelection = (doc: Document) => {
    const selection = doc.getSelection();
    if (!selection || selection.rangeCount > 0) return;

    selection.selectAllChildren(doc.body);
    selection.collapseToEnd();
  };

  const handleTool = (tool: TextEditorAction, keepFocus: boolean) => {
    const doc = _harIframe.current?.contentDocument;
    if (disabled || !doc || unavailableTools.includes(tool)) return;

    if (tool === "link") {
      if (link) closeLink();
      else openLink();
      return;
    }

    // Fareyle tıklamada yazmaya devam edilir; klavyede odak araç çubuğunda kalır
    if (!keepFocus) doc.body.focus();
    ensureSelection(doc);

    const block = TOOL_BLOCKS[tool];
    if (block) {
      const isActive = getSelectedElement(doc)?.closest(block);
      doc.execCommand("formatBlock", false, isActive ? "<p>" : `<${block}>`);
    } else {
      doc.execCommand(TOOL_COMMANDS[tool] ?? tool, false);
    }

    syncTools(doc);
  };

  const handleToolbarKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const buttons = Array.from(_toolbar.current?.querySelectorAll<HTMLButtonElement>("button[data-tool]") ?? []);
    const current = buttons.indexOf(event.target as HTMLButtonElement);
    if (current === -1) return;

    const next = {
      ArrowRight: wrapIndex(current + 1, buttons.length),
      ArrowLeft: wrapIndex(current - 1, buttons.length),
      Home: 0,
      End: buttons.length - 1,
    }[event.key];
    if (next === undefined) return;

    event.preventDefault();
    buttons[next]?.focus();
  };

  // methods -> Link
  const openLink = () => {
    const doc = _harIframe.current?.contentDocument;
    if (!doc || _disabled.current) return;

    ensureSelection(doc);
    const selection = doc.getSelection();
    const anchor = getSelectedElement(doc)?.closest("a");
    // Odak adres alanına geçince seçim kaybolabilir; uygulanacağı yer saklanır
    const range = selection?.rangeCount ? selection.getRangeAt(0).cloneRange() : doc.createRange();
    if (anchor) range.selectNodeContents(anchor);

    _linkRange.current = range;
    setLink({ url: anchor?.getAttribute("href") ?? "", exists: Boolean(anchor), invalid: false });
  };

  const closeLink = () => {
    _linkRange.current = null;
    setLink(null);
    _harIframe.current?.contentDocument?.body.focus();
  };

  const restoreLinkRange = () => {
    const doc = _harIframe.current?.contentDocument;
    const range = _linkRange.current;
    if (!doc || !range) return null;

    doc.body.focus();
    const selection = doc.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    return { doc, range };
  };

  const applyLink = () => {
    if (!link) return;

    const url = normalizeLinkUrl(link.url);
    if (!url) {
      setLink({ ...link, invalid: true });
      return;
    }

    const target = restoreLinkRange();
    if (!target) return;

    if (target.range.collapsed) {
      const text = escapeHtml(link.url.trim());
      target.doc.execCommand("insertHTML", false, `<a href="${escapeHtml(url)}">${text}</a>`);
    } else {
      target.doc.execCommand("createLink", false, url);
    }

    closeLink();
  };

  const removeLink = () => {
    restoreLinkRange()?.doc.execCommand("unlink", false);
    closeLink();
  };

  const handleLinkKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter" && event.key !== "Escape") return;

    // Editör bir form ya da modal içindeyse form gönderilmesin, modal kapanmasın
    event.preventDefault();
    event.stopPropagation();
    if (event.key === "Enter") applyLink();
    else closeLink();
  };

  // methods -> Content
  const emitChange = (doc: Document) => {
    if (_onChangeTimeOut.current) clearTimeout(_onChangeTimeOut.current);
    _onChangeTimeOut.current = null;

    const content = serializeContent(doc.body);
    const html = isEmptyHtml(content) ? "" : content;
    if (html === _lastHtml.current) return;

    _lastHtml.current = html;
    _onChange.current(html || undefined);
  };

  const syncContent = (doc: Document) => {
    setCharacterCount(getCharacterCount(doc.body.textContent));

    const list = _dynamicList.current;
    if (!list) return;
    // Etiketler içerikten okunur; böylece başlangıç değeri, geri alma ve kesme de listeye yansır
    setTagged((prev) => resolveTaggedItems(getTagNames(doc), list.render?.items, list.render?.display, prev));
  };

  const handlePaste = (event: ClipboardEvent) => {
    const doc = _harIframe.current?.contentDocument;
    const html = event.clipboardData?.getData("text/html");
    // Düz metin ve görsel dosyası yapıştırmayı tarayıcı doğru yönetir
    if (!doc || !html || _disabled.current) return;

    event.preventDefault();
    doc.execCommand("insertHTML", false, sanitizePaste(html));
  };

  // Figma Text Editor: seçili araç, imlecin bulunduğu metnin biçiminden türetilir
  const syncTools = (doc: Document) => {
    const element = getSelectedElement(doc);
    const query = (method: "queryCommandState" | "queryCommandEnabled", command: string) => {
      try {
        return doc[method](command);
      } catch {
        return false;
      }
    };

    const active = (Object.keys(TOOL_ICONS) as TextEditorAction[]).filter((tool) => {
      if (tool === "undo" || tool === "redo") return false;
      // Bağlantının kendi alt çizgisi "altı çizili" biçimi sayılmaz
      if (tool === "underline" && element?.closest("a")) return Boolean(element.closest("u"));

      const selector = tool === "link" ? "a" : TOOL_BLOCKS[tool];
      return selector ? Boolean(element?.closest(selector)) : query("queryCommandState", TOOL_COMMANDS[tool] ?? tool);
    });
    const unavailable = (["undo", "redo"] as const).filter((tool) => !query("queryCommandEnabled", tool));

    setActiveTools((prev) => (prev.join() === active.join() ? prev : active));
    setUnavailableTools((prev) => (prev.join() === unavailable.join() ? prev : unavailable));
  };

  const handleFocus = () => _harIframe.current?.classList.add("focused");

  const handleBlur = () => {
    _harIframe.current?.classList.remove("focused");
  };

  const handleMouseDown = () => {
    if (disabled) return;

    // Resizebar a tıklandığında iframe içerisinde bulunan window'un event listenerı olmadığı için orada resize çalışmayacaktır.
    // Bu yüzden önüne bir duvar örüyoruz ve mevcut sayfanın window'unda işlem yapmaya devam ediyor.
    const resizeItem = document.createElement("div");
    resizeItem.classList.add("har-text-editor--block-item");
    _container.current?.appendChild(resizeItem);

    window.addEventListener("mousemove", handleResize);

    window.addEventListener(
      "mouseup",
      () => {
        resizeItem.remove();
        window.removeEventListener("mousemove", handleResize);
      },
      { once: true },
    );
  };

  const resizeBy = (delta: number) => {
    const current = _harIframe.current?.offsetHeight ?? height ?? EDITOR_DEFAULT_HEIGHT;
    setEditorHeight((prev) => clampEditorHeight((prev ?? current) + delta));
  };

  const handleResize = (event: MouseEvent) => resizeBy(event.movementY);

  const handleResizeKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) return;

    event.preventDefault();
    resizeBy(event.key === "ArrowDown" ? EDITOR_RESIZE_STEP : -EDITOR_RESIZE_STEP);
  };

  const closeAliasPanel = useCallback(() => {
    if (!_aliasOpen.current) return;

    _aliasOpen.current = false;
    _aliasQuery.current = "";
    _target.current = null;
    setAtRect(null);
    setFiltered(null);
    setNavigationIndex(0);
    setAliasScrollTop(0);
    setAliasPos(null);
    setAliasReady(false);
  }, []);

  const insertAliasItem = useCallback(
    (item: T) => {
      const list = _dynamicList.current;
      const iframeDoc = _harIframe.current?.contentDocument || iframeDocument;
      if (!list || !iframeDoc) return;

      const selection = iframeDoc.getSelection();
      const node =
        selection?.anchorNode && selection.anchorNode.nodeType === Node.TEXT_NODE
          ? selection.anchorNode
          : _target.current;

      if (!selection || selection.rangeCount === 0 || !node || node.nodeType !== Node.TEXT_NODE) return;

      const text = node.textContent ?? "";
      const trigger = list.triggerKey ?? DEFAULT_TRIGGER_KEY;
      const match = getTriggerQuery(text, trigger);
      if (!match) return;

      const range = selection.getRangeAt(0).cloneRange();
      range.setStart(node, match.atIndex);
      range.setEnd(node, match.atIndex + trigger.length + match.query.length);

      const itemText = getDisplayText(item, list.render.display);
      const tag = escapeHtml(itemText);

      selection.removeAllRanges();
      selection.addRange(range);
      // DOM'a doğrudan yazmak tarayıcının geri alma geçmişini bozar; komutla eklenir
      iframeDoc.execCommand(
        "insertHTML",
        false,
        `<span data-tag="${tag}" class="har-alias-token">${escapeHtml(trigger)}${tag}</span> \u200B`,
      );
      iframeDoc.body.focus();

      closeAliasPanel();
    },
    [closeAliasPanel, iframeDocument],
  );

  const syncAliasPanel = useCallback(() => {
    const list = _dynamicList.current;
    const iframeDoc = _harIframe.current?.contentDocument;

    if (!list) {
      closeAliasPanel();
      return;
    }

    if (_disabled.current || !iframeDoc) {
      closeAliasPanel();
      return;
    }

    const selection = iframeDoc.getSelection();
    if (!selection || selection.rangeCount === 0) {
      closeAliasPanel();
      return;
    }

    const node = selection.anchorNode;
    const parent = node instanceof HTMLElement ? node : node?.parentElement;

    if (!node || node.nodeType !== Node.TEXT_NODE || parent?.dataset?.tag) {
      closeAliasPanel();
      return;
    }

    const text = node.textContent ?? "";
    const match = getTriggerQuery(text, list.triggerKey ?? DEFAULT_TRIGGER_KEY);

    if (!match) {
      closeAliasPanel();
      return;
    }

    const range = selection.getRangeAt(0).cloneRange();
    try {
      range.setStart(node, match.atIndex);
      range.collapse(true);
    } catch {
      range.collapse(true);
    }

    const rect = range.getBoundingClientRect();
    const queryChanged = _aliasQuery.current !== match.query;

    _target.current = node;
    _aliasOpen.current = true;
    _aliasQuery.current = match.query;
    setAtRect(rect);
    setFiltered(match.query);

    if (queryChanged) {
      _navigationIndex.current = 0;
      setNavigationIndex(0);
      setAliasScrollTop(0);
      if (_harAliasList.current) _harAliasList.current.scrollTop = 0;
    }
  }, [closeAliasPanel]);

  _openLink.current = openLink;
  _insertAliasItem.current = insertAliasItem;
  _closeAliasPanel.current = closeAliasPanel;
  _syncAliasPanel.current = syncAliasPanel;

  const scheduleAliasSync = () => {
    if (typeof window === "undefined" || !_dynamicList.current) return;
    if (_aliasFrame.current) return;

    _aliasFrame.current = window.requestAnimationFrame(() => {
      _aliasFrame.current = 0;
      _syncAliasPanel.current();
    });
  };

  // methods -> Alias Panel
  const handleEditorKeydown = (event: KeyboardEvent) => {
    if (event.isComposing) return;

    if ((event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === "k") {
      // Araç gösterilmiyorsa kısayol tarayıcıya bırakılır
      if (!_toolbar.current?.querySelector('[data-tool="link"]')) return;
      event.preventDefault();
      _openLink.current();
      return;
    }

    const list = _dynamicList.current;
    if (_aliasOpen.current) {
      const key = event.key;
      const count = _filteredItems.current.length;

      if (key === "ArrowDown" || key === "ArrowUp") {
        event.preventDefault();
        setNavigationIndex((prev) => {
          const next = wrapIndex(key === "ArrowDown" ? prev + 1 : prev - 1, count);
          _navigationIndex.current = next;
          return next;
        });
        return;
      }

      if (key === "Enter" || key === "Tab") {
        const item = _filteredItems.current[_navigationIndex.current];
        if (!item) return;
        event.preventDefault();
        _insertAliasItem.current(item);
        return;
      }

      if (key === "Escape") {
        event.preventDefault();
        _closeAliasPanel.current();
        return;
      }
    }

    if (event.key === "Enter" && !event.shiftKey) {
      const doc = _harIframe.current?.contentDocument;
      const quote = doc && getSelectedElement(doc)?.closest("blockquote");

      // Listelerdeki gibi: boş alıntı satırında Enter alıntıdan çıkar
      if (quote && isEmptyHtml(quote.innerHTML)) {
        event.preventDefault();
        doc.execCommand("formatBlock", false, "<p>");
        return;
      }
    }

    if (!list) return;

    const key = event.key;
    if (key !== "Backspace" && key !== "Delete") return;

    const selection = _harIframe.current?.contentDocument?.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    // Seçili metnin silinmesini tarayıcı yönetir; etiket listesi içerikten güncellenir
    if (!selection.isCollapsed) return;

    const container = selection.anchorNode?.parentElement;
    if (container?.tagName !== "SPAN" || !container.dataset.tag) return;

    // İmleç etiketin içindeyken tek harf değil etiketin tamamı silinir
    event.preventDefault();
    const range = container.ownerDocument.createRange();
    range.selectNode(container);
    selection.removeAllRanges();
    selection.addRange(range);
    container.ownerDocument.execCommand("delete", false);
  };

  // useEffects
  useEffect(() => {
    // Dışarıdan gelen value'yu editöre yazar; kendi yayınladığımız içerik için çalışmaz
    if (!iframeDocument || (value ?? "") === _lastHtml.current) return;

    if (_onChangeTimeOut.current) clearTimeout(_onChangeTimeOut.current);
    _onChangeTimeOut.current = null;
    _lastHtml.current = value ?? "";
    iframeDocument.body.replaceChildren(...Array.from(sanitizeHtml(value ?? "").childNodes));
    // Bu yazma kullanıcı değişikliği değildir, onChange tetiklememeli
    _observer.current?.takeRecords();
    syncContent(iframeDocument);
    syncTools(iframeDocument);
  }, [value, iframeDocument]);

  useEffect(() => {
    // onChange değiştiğinde ref'i güncelle
    _onChange.current = onChange;
  }, [onChange]);

  useEffect(() => {
    _disabled.current = disabled;
  }, [disabled]);

  useEffect(() => {
    // Iframe yüklendikten sonra çalışacaktır.
    if (!iframe) return;

    const _iframeDocument = iframe.contentDocument || iframe.contentWindow?.document;
    if (!_iframeDocument) return;

    setIframeDocument(_iframeDocument);
    _iframeDocument.designMode = _disabled.current ? "off" : "on";
    // Enter ile açılan satırlar <div> yerine <p> olur
    _iframeDocument.execCommand("defaultParagraphSeparator", false, "p");
    applyIframeTheme(_iframeDocument, _dynamicList.current?.color);

    // Herhangi bir değişikliği izlemek için MutationObserver kullan
    const observer = new MutationObserver((records) => {
      // body'nin kendi nitelikleri (aria-label vb.) içerik değildir
      if (records.every((record) => record.type === "attributes" && record.target === _iframeDocument.body)) return;

      syncContent(_iframeDocument);
      if (_disabled.current) return;
      if (_onChangeTimeOut.current) clearTimeout(_onChangeTimeOut.current);
      _onChangeTimeOut.current = setTimeout(() => emitChange(_iframeDocument), CHANGE_DELAY);
    });
    _observer.current = observer;

    // Bekleyen değişikliği hemen yayınla: kaydet düğmesine basan kullanıcı son yazdığını kaybetmesin
    const flushChange = () => {
      if (_onChangeTimeOut.current) emitChange(_iframeDocument);
    };

    // İmleç ya da seçim değiştiğinde araç çubuğundaki seçili biçimleri güncelle
    const handleSelectionFormat = () => syncTools(_iframeDocument);

    // Observer'ı body üzerinde başlat
    observer.observe(_iframeDocument.body, {
      childList: true,
      subtree: true,
      characterData: true,
      // Hizalama ve bağlantı adresi yalnızca nitelik değiştirir
      attributes: true,
    });

    _iframeDocument.body.addEventListener("focus", handleFocus);
    _iframeDocument.body.addEventListener("blur", handleBlur);
    _iframeDocument.body.addEventListener("input", scheduleAliasSync);
    _iframeDocument.addEventListener("selectionchange", scheduleAliasSync);
    _iframeDocument.addEventListener("selectionchange", handleSelectionFormat);
    _iframeDocument.body.addEventListener("keydown", handleEditorKeydown);
    _iframeDocument.body.addEventListener("blur", flushChange);
    _iframeDocument.body.addEventListener("input", handleSelectionFormat);
    _iframeDocument.body.addEventListener("paste", handlePaste);

    return () => {
      flushChange();
      observer.disconnect();
      _observer.current = null;

      _iframeDocument.body.removeEventListener("focus", handleFocus);
      _iframeDocument.body.removeEventListener("blur", handleBlur);
      _iframeDocument.body.removeEventListener("input", scheduleAliasSync);
      _iframeDocument.removeEventListener("selectionchange", scheduleAliasSync);
      _iframeDocument.removeEventListener("selectionchange", handleSelectionFormat);
      _iframeDocument.body.removeEventListener("keydown", handleEditorKeydown);
      _iframeDocument.body.removeEventListener("blur", flushChange);
      _iframeDocument.body.removeEventListener("input", handleSelectionFormat);
      _iframeDocument.body.removeEventListener("paste", handlePaste);

      if (_aliasFrame.current) {
        window.cancelAnimationFrame(_aliasFrame.current);
        _aliasFrame.current = 0;
      }
    };
  }, [iframe]);

  useEffect(() => {
    if (!iframeDocument) return;
    iframeDocument.designMode = disabled ? "off" : "on";
    if (disabled) setLink(null);
  }, [disabled, iframeDocument]);

  useEffect(() => {
    if (!iframeDocument) return;

    // iframe içinden dışarıdaki etikete id ile bağlanılamaz; ad ve hata metni doğrudan yazılır
    const { body, documentElement } = iframeDocument;
    documentElement.lang = document.documentElement.lang;
    body.setAttribute("role", "textbox");
    body.setAttribute("aria-multiline", "true");
    body.setAttribute("aria-label", label);
    body.setAttribute("aria-disabled", String(Boolean(disabled)));
    body.setAttribute("aria-invalid", String(Boolean(validationText)));
    if (validationText) body.setAttribute("aria-description", validationText);
    else body.removeAttribute("aria-description");
  }, [iframeDocument, label, disabled, validationText]);

  useEffect(() => {
    // Mention listesi sonradan yüklenirse mevcut etiketleri öğelerle eşle
    if (iframeDocument) syncContent(iframeDocument);
  }, [iframeDocument, dynamicList?.render?.items]);

  useEffect(() => {
    // Bağlantı alanı açılınca doğrudan adres yazılabilsin
    if (link) _linkInput.current?.focus();
  }, [link !== null]);

  useEffect(() => {
    if (!iframeDocument) return;

    const applyTheme = () => applyIframeTheme(iframeDocument, _dynamicList.current?.color);

    applyTheme();

    const observer = new MutationObserver(applyTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", applyTheme);

    return () => {
      observer.disconnect();
      media.removeEventListener("change", applyTheme);
    };
  }, [iframeDocument, dynamicList?.color]);

  useEffect(() => {
    dynamicList?.onTagged && dynamicList?.onTagged(tagged);
  }, [tagged]);

  useEffect(() => {
    if (filteredItems.length === 0) {
      if (navigationIndex !== 0) {
        _navigationIndex.current = 0;
        setNavigationIndex(0);
      }
      return;
    }

    if (navigationIndex < filteredItems.length) return;

    const next = filteredItems.length - 1;
    _navigationIndex.current = next;
    setNavigationIndex(next);
  }, [filteredItems.length, navigationIndex]);

  useEffect(() => {
    if (!_harIframe.current) return;

    setIframe(_harIframe.current);

  }, []);

  useEffect(() => {
    if (!atRect) return;

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (_harAliasPanel.current?.contains(target)) return;
      if (_harIframe.current?.contains(target)) return;
      _closeAliasPanel.current();
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [atRect]);

  useLayoutEffect(() => {
    const list = _harAliasList.current;
    if (!list || !atRect) return;

    const nextTop = scrollIndexIntoView(list.scrollTop, navigationIndex, list.clientHeight);
    if (nextTop !== list.scrollTop) list.scrollTop = nextTop;
  }, [navigationIndex, atRect]);

  useLayoutEffect(() => {
    if (!atRect || !_harAliasPanel.current || !_harIframe.current) {
      setAliasReady(false);
      return;
    }

    const panelRect = _harAliasPanel.current.getBoundingClientRect();
    const iframeRect = _harIframe.current.getBoundingClientRect();
    const next = calculateAliasPanelPosition({
      caret: {
        top: atRect.top,
        left: atRect.left,
        bottom: atRect.bottom,
        height: atRect.height,
      },
      iframe: { top: iframeRect.top, left: iframeRect.left },
      panel: {
        width: Math.max(panelRect.width, ALIAS_PANEL_MIN_WIDTH),
        height: panelRect.height || estimateAliasPanelHeight(filteredItems.length),
      },
      viewport: { width: window.innerWidth, height: window.innerHeight },
    });

    setAliasPos((prev) =>
      prev && prev.top === next.top && prev.left === next.left && prev.placement === next.placement ? prev : next,
    );

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setAliasReady(true);
      return;
    }

    let inner = 0;
    const outer = window.requestAnimationFrame(() => {
      inner = window.requestAnimationFrame(() => setAliasReady(true));
    });

    return () => {
      window.cancelAnimationFrame(outer);
      window.cancelAnimationFrame(inner);
    };
  }, [atRect, filteredItems.length]);

  return (
    <div
      ref={_container}
      className={_wrapperClassName.join(" ")}
    >
      <div className="har-text-editor">
        {placeholder && (
          <label ref={_label} onClick={() => iframeDocument?.body.focus()}>
            {validation && "* "}
            {placeholder}
          </label>
        )}

        <div className="field">
          {actions.length > 0 && (
            <div
              ref={_toolbar}
              className="toolbar"
              role="toolbar"
              aria-label={t("TextEditor.Toolbar")}
              aria-disabled={disabled || undefined}
              onKeyDown={handleToolbarKeyDown}
            >
              {tools.map((tool, index) => {
                if (tool === "divider") {
                  return <span key={`divider-${tools[index - 1]}`} className="divider" aria-hidden="true" />;
                }

                const isHistory = tool === "undo" || tool === "redo";
                const isActive = tool === "link" ? link !== null || activeTools.includes(tool) : activeTools.includes(tool);
                const shortcut = TOOL_SHORTCUTS[tool];
                const toolLabel = t(TOOL_LABELS[tool]);
                const tooltip = shortcut ? `${toolLabel} (${Utils.GetOSShortCutIcons()} + ${shortcut})` : toolLabel;

                return (
                  <Tooltip key={tool} text={tooltip}>
                    <Button
                      type="button"
                      variant="borderless"
                      color="gray"
                      size="sm"
                      shape="square"
                      data-tool={tool}
                      tabIndex={!disabled && tool === tabStop ? 0 : -1}
                      aria-label={toolLabel}
                      aria-pressed={isHistory ? undefined : isActive}
                      aria-disabled={disabled || unavailableTools.includes(tool) || undefined}
                      className={isActive ? "is-active" : undefined}
                      icon={{ element: <Icon icon={TOOL_ICONS[tool]} fill="currentColor" /> }}
                      onFocus={() => setFocusedTool(tool)}
                      onMouseDown={(event) => event.preventDefault()}
                      // detail, klavyeyle tetiklenen tıklamada 0'dır
                      onClick={(event) => handleTool(tool, event.detail === 0)}
                    />
                  </Tooltip>
                );
              })}
            </div>
          )}

          {link && (
            <div className="link-bar" role="group" aria-label={t("TextEditor.Link")}>
              <div className="link-input">
                <Input
                  ref={_linkInput}
                  size="sm"
                  placeholder={t("TextEditor.Link.Url")}
                  aria-label={t("TextEditor.Link.Url")}
                  aria-invalid={link.invalid}
                  aria-describedby={link.invalid ? `${validationId}-link` : undefined}
                  color={link.invalid ? "red" : "gray"}
                  value={link.url}
                  onChange={(event) => setLink({ ...link, url: event.target.value, invalid: false })}
                  onKeyDown={handleLinkKeyDown}
                />
              </div>
              <Button type="button" size="sm" onClick={applyLink}>
                {t("TextEditor.Link.Apply")}
              </Button>
              {link.exists && (
                <Button type="button" size="sm" variant="borderless" color="red" onClick={removeLink}>
                  {t("TextEditor.Link.Remove")}
                </Button>
              )}
              <Button type="button" size="sm" variant="borderless" color="gray" onClick={closeLink}>
                {t("TextEditor.Link.Cancel")}
              </Button>
              {link.invalid && (
                <span id={`${validationId}-link`} className="har-validation-text" role="alert">
                  {t("TextEditor.Link.Invalid")}
                </span>
              )}
            </div>
          )}

          <iframe
            ref={_harIframe}
            name={name}
            title={label}
            height={height}
            style={editorHeight === undefined ? undefined : { height: editorHeight }}
          />

          {counter && (
            <div className={isOverLimit ? "counter is-over" : "counter"}>
              {maxCharacters === undefined
                ? t("TextEditor.Counter", characterCount)
                : t("TextEditor.Counter.Max", characterCount, maxCharacters)}
            </div>
          )}

          <div
            className="resize"
            role="separator"
            aria-orientation="horizontal"
            aria-label={t("TextEditor.Resize")}
            aria-valuemin={EDITOR_MIN_HEIGHT}
            aria-valuenow={editorHeight ?? height ?? EDITOR_DEFAULT_HEIGHT}
            tabIndex={disabled ? -1 : 0}
            onMouseDown={handleMouseDown}
            onKeyDown={handleResizeKeyDown}
          ></div>
        </div>

        {validation?.text && <span className="har-validation-text">{validation.text}</span>}
      </div>

      {dynamicList &&
        atRect &&
        ReactDOM.createPortal(
          <div
            ref={_harAliasPanel}
            className={[
              "har-alias-panel",
              aliasPos?.placement === "top" ? "is-top" : "is-bottom",
              aliasReady ? "is-ready" : undefined,
            ]
              .filter(Boolean)
              .join(" ")}
            role="listbox"
            aria-label={t("TextEditor.Mentions")}
            aria-activedescendant={filteredItems[navigationIndex] ? `har-alias-option-${navigationIndex}` : undefined}
            style={{
              top: aliasPos?.top ?? 0,
              left: aliasPos?.left ?? 0,
              minWidth: ALIAS_PANEL_MIN_WIDTH,
            }}
          >
            <div className="har-alias-panel__header">
              <span className="har-alias-panel__query">
                {triggerKey}
                {filtered}
              </span>
              <span className="har-alias-panel__count">{filteredItems.length}</span>
            </div>

            {filteredItems.length > 0 ? (
              <div
                ref={_harAliasList}
                className="har-alias-panel__list"
                style={{ maxHeight: ALIAS_VISIBLE_COUNT * ALIAS_ITEM_HEIGHT }}
                onScroll={(event) => {
                  const top = event.currentTarget.scrollTop;
                  if (_aliasScrollFrame.current) window.cancelAnimationFrame(_aliasScrollFrame.current);
                  _aliasScrollFrame.current = window.requestAnimationFrame(() => {
                    _aliasScrollFrame.current = 0;
                    setAliasScrollTop(top);
                  });
                }}
              >
                <div className="har-alias-panel__spacer" style={{ height: aliasWindow.height }}>
                  <div
                    className="har-alias-panel__window"
                    style={{ transform: `translateY(${aliasWindow.offsetTop}px)` }}
                  >
                    {visibleItems.map((item, offset) => {
                      const index = aliasWindow.start + offset;
                      const displayText = getDisplayText(item, dynamicList.render.display);
                      const tone = getAvatarTone(displayText);
                      const isActive = index === navigationIndex;

                      return (
                        <div
                          key={`${displayText}-${index}`}
                          id={`har-alias-option-${index}`}
                          role="option"
                          aria-selected={isActive}
                          className={["har-alias-panel__option", isActive ? "is-active" : undefined]
                            .filter(Boolean)
                            .join(" ")}
                          style={{ height: ALIAS_ITEM_HEIGHT }}
                          onMouseEnter={() => {
                            _navigationIndex.current = index;
                            setNavigationIndex(index);
                          }}
                          onMouseDown={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            insertAliasItem(item);
                          }}
                        >
                          <span className={`har-alias-panel__avatar is-${tone}`} aria-hidden="true">
                            {getInitials(displayText)}
                          </span>
                          <span className="har-alias-panel__label">
                            {splitMatchParts(displayText, filtered ?? "").map((part, partIndex) =>
                              part.match ? (
                                <span key={`${index}-m-${partIndex}`} className="har-alias-panel__match">
                                  {part.text}
                                </span>
                              ) : (
                                <span key={`${index}-t-${partIndex}`}>{part.text}</span>
                              ),
                            )}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="har-alias-panel__empty">{t("TextEditor.Mentions.Empty")}</div>
            )}

            <div className="har-alias-panel__hint">
              <span>↑↓ {t("TextEditor.Mentions.Navigate")}</span>
              <span>↵ {t("TextEditor.Mentions.Select")}</span>
              <span>esc {t("TextEditor.Mentions.Close")}</span>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};

TextEditor.displayName = "TextEditor";

export default TextEditor;
