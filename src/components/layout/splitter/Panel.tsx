import React from "react";
import type { ISplitterPanelProps } from "./IProps";

const Panel: React.FC<ISplitterPanelProps> = ({
  children,
  className,
  style,
  // Splitter tarafından okunur; burada yalnız DOM'a geçmesi engellenir
  config: ignoredConfig,
  onCollapse: ignoredOnCollapse,
  ...attributes
}) => {
  // refs
  const _panelClassName: string[] = ["panel"];
  if (className) _panelClassName.push(className);

  return (
    <div {...attributes} className={_panelClassName.join(" ")} style={style}>
      {children}
    </div>
  );
};

Panel.displayName = "Splitter.Panel";
export default Panel;
