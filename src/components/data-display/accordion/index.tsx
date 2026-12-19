"use client";

import React, { useId, useState } from "react";
import IProps from "./IProps";
import "../../../assets/css/components/data-display/accordion/styles.css";
import { Icon } from "../../icons";
import { toggleKey } from "./helpers";

const Accordion: React.FC<IProps> = ({
  items,
  multiple = false,
  value,
  defaultValue = [],
  onChange,
  config,
  className,
  ...attributes
}) => {
  // refs
  const _accordionClassName: string[] = ["har-accordion", `indicator-${config?.indicator ?? "chevron"}`];
  if (className) _accordionClassName.push(className);

  // states
  const [uncontrolled, setUncontrolled] = useState<string[]>(defaultValue);

  // hooks
  const uid = useId();

  // variables
  const open = value ?? uncontrolled;
  const indicator = config?.indicator ?? "chevron";

  // methods
  const handleToggle = (key: string) => {
    const next = toggleKey(open, key, multiple);
    if (value === undefined) setUncontrolled(next);
    onChange?.(next);
  };

  const renderIndicator = () => {
    if (indicator === "plus") return <Icon icon="Add" size={16} />;
    if (indicator === "chevron-close") return <Icon icon="X" size={16} />;
    if (indicator === "plus-minus") {
      return (
        <span className="plus-minus">
          <span className="bar horizontal" />
          <span className="bar vertical" />
        </span>
      );
    }
    return <Icon icon="CaretRight" size={16} />;
  };

  return (
    <div {...attributes} className={_accordionClassName.join(" ")}>
      {items.map((item) => {
        const expanded = open.includes(item.key);
        const headerId = `${uid}-${item.key}-header`;
        const panelId = `${uid}-${item.key}-panel`;

        return (
          <div key={item.key} className={["item", expanded ? "is-open" : undefined].filter(Boolean).join(" ")}>
            <button
              type="button"
              id={headerId}
              className="header"
              aria-expanded={expanded}
              aria-controls={panelId}
              disabled={item.disabled}
              onClick={() => handleToggle(item.key)}
            >
              <span className="title">{item.title}</span>
              <span className="indicator" aria-hidden>
                {renderIndicator()}
              </span>
            </button>
            <div id={panelId} className="panel" role="region" aria-labelledby={headerId}>
              <div className="panel-body">
                <div className="panel-inner">{item.content}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

Accordion.displayName = "Accordion";
export default Accordion;
