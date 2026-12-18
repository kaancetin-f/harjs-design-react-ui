"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CheckIcon, CloseIcon, CopyIcon } from "@/components/ds/icons";
import { tokensFor } from "@/components/ds/xray-tokens";

type Box = { left: number; top: number; width: number; height: number };

type Row = { label: string; value: string; tokens: string[] };

const px = (n: number) => `${Math.round(n * 10) / 10}px`;

const toBox = (el: Element): Box => {
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height };
};

function describe(el: Element): string {
  const har = Array.from(el.classList).find((c) => c.startsWith("har-"));
  if (har) return har.replace(/^har-/, "").replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());
  const role = el.getAttribute("role");
  const first = el.classList[0];
  return [el.tagName.toLowerCase(), role ? `[${role}]` : "", first ? `.${first}` : ""].join("");
}

function inspect(el: Element): { title: string; groups: { title: string; rows: Row[] }[] } {
  const c = getComputedStyle(el);
  const r = el.getBoundingClientRect();
  const sides = (key: "padding" | "margin") =>
    ["Top", "Right", "Bottom", "Left"].map((s) => c.getPropertyValue(`${key}-${s.toLowerCase()}`)).join(" / ");
  const row = (label: string, value: string, ...props: string[]): Row => ({
    label,
    value,
    tokens: Array.from(new Set(props.flatMap((p) => tokensFor(el, p)))),
  });
  const hasText = Array.from(el.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim());
  const visible = (rows: Row[]) =>
    rows.filter((x) => x.value && !/^(0px( \/ 0px)*|none|normal|rgba\(0, 0, 0, 0\)|auto)$/.test(x.value) || x.tokens.length);

  return {
    title: describe(el),
    groups: [
      {
        title: "Layout",
        rows: visible([
          { label: "Size", value: `${px(r.width)} × ${px(r.height)}`, tokens: tokensFor(el, "height") },
          row("Padding · T/R/B/L", sides("padding"), "padding-top", "padding-left"),
          row("Margin · T/R/B/L", sides("margin"), "margin"),
          row("Gap", c.rowGap === "normal" ? "" : c.rowGap, "row-gap"),
          row("Radius", c.borderTopLeftRadius, "border-top-left-radius"),
          row("Border width", c.borderTopWidth, "border-top-width"),
        ]),
      },
      {
        title: "Typography",
        rows: hasText
          ? visible([
              row("Font", c.fontFamily.split(",")[0].replace(/"/g, ""), "font-family", "font"),
              row("Size / line", `${c.fontSize} / ${c.lineHeight}`, "font-size", "line-height"),
              row("Weight", c.fontWeight, "font-weight"),
              row("Letter spacing", c.letterSpacing, "letter-spacing"),
            ])
          : [],
      },
      {
        title: "Color",
        rows: visible([
          row("Text", hasText ? c.color : "", "color"),
          row("Background", c.backgroundColor, "background-color"),
          row("Border", c.borderTopStyle === "none" ? "" : c.borderTopColor, "border-top-color"),
          row("Fill", c.getPropertyValue("fill") === "rgb(0, 0, 0)" ? "" : c.getPropertyValue("fill"), "fill"),
        ]),
      },
      { title: "Effects", rows: visible([row("Shadow", c.boxShadow, "box-shadow")]) },
    ].filter((g) => g.rows.length > 0),
  };
}

function CopyToken({ token }: { token: string }) {
  // states
  const [copied, setCopied] = useState(false);

  // methods
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(`var(${token})`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* pano izni yok */
    }
  }

  return (
    <button type="button" className="ds-xray-token" onClick={handleCopy} title={`Copy var(${token})`}>
      <span>{token}</span>
      {copied ? <CheckIcon /> : <CopyIcon />}
    </button>
  );
}

export function XrayInspector({ target, onClose }: { target: HTMLElement; onClose: () => void }) {
  // states
  const [hovered, setHovered] = useState<Element | null>(null);
  const [selected, setSelected] = useState<Element | null>(null);
  const [, setFrame] = useState(0);

  // variables
  const details = selected?.isConnected ? inspect(selected) : null;
  const hoverBox = hovered?.isConnected ? toBox(hovered) : null;
  const selectedBox = selected?.isConnected ? toBox(selected) : null;
  const padding = selected?.isConnected ? getComputedStyle(selected) : null;

  // methods
  const pick = useCallback(
    (node: EventTarget | null): Element | null => {
      if (!(node instanceof Element) || !target.contains(node) || node === target) return null;
      return node;
    },
    [target],
  );

  // useEffects
  useEffect(() => {
    const onMove = (event: PointerEvent) => setHovered(pick(event.target));
    const onLeave = () => setHovered(null);
    // X-ray açıkken önizlemedeki tıklamalar bileşeni tetiklemez, yalnızca seçim yapar.
    const onClick = (event: MouseEvent) => {
      const el = pick(event.target);
      if (!el) return;
      event.preventDefault();
      event.stopPropagation();
      setSelected(el);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      onClose();
    };
    const onScroll = () => setFrame((n) => n + 1);

    target.addEventListener("pointermove", onMove);
    target.addEventListener("pointerleave", onLeave);
    target.addEventListener("click", onClick, true);
    document.addEventListener("keydown", onKey, true);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onScroll);
    return () => {
      target.removeEventListener("pointermove", onMove);
      target.removeEventListener("pointerleave", onLeave);
      target.removeEventListener("click", onClick, true);
      document.removeEventListener("keydown", onKey, true);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onScroll);
    };
  }, [target, pick, onClose]);

  return createPortal(
    <div className="ds-xray-overlay">
      {hoverBox && hovered !== selected ? (
        <div className="ds-xray-box is-hover" style={hoverBox}>
          <span>{`${px(hoverBox.width)} × ${px(hoverBox.height)}`}</span>
        </div>
      ) : null}
      {selectedBox && padding ? (
        <div className="ds-xray-box is-selected" style={selectedBox}>
          <div
            className="ds-xray-padding"
            style={{
              borderTopWidth: padding.paddingTop,
              borderRightWidth: padding.paddingRight,
              borderBottomWidth: padding.paddingBottom,
              borderLeftWidth: padding.paddingLeft,
            }}
          />
          <span>{`${px(selectedBox.width)} × ${px(selectedBox.height)}`}</span>
        </div>
      ) : null}

      <aside className="ds-xray-panel" aria-label="X-ray inspector">
        <div className="ds-xray-head">
          <div>
            <strong>X-ray</strong>
            <span>Rendered preview</span>
          </div>
          <button type="button" className="ds-icon-button" aria-label="Close inspector" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>
        {details ? (
          <>
            <h3 className="ds-xray-title">{details.title}</h3>
            {details.groups.map((group) => (
              <div key={group.title} className="ds-xray-group">
                <h4>{group.title}</h4>
                {group.rows.map((r) => (
                  <div key={r.label} className="ds-xray-row">
                    <span>{r.label}</span>
                    <code>{r.value}</code>
                    {r.tokens.length ? (
                      <div className="ds-xray-tokens">
                        {r.tokens.map((token) => (
                          <CopyToken key={token} token={token} />
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            ))}
          </>
        ) : (
          <p className="ds-xray-hint">Hover the preview to measure elements. Click one to see its tokens.</p>
        )}
      </aside>
    </div>,
    document.body,
  );
}
