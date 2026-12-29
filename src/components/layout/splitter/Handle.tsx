import React from "react";
import type { ISplitterHandle } from "./IProps";
import { Icon } from "../../icons";

interface IHandleProps extends React.HTMLAttributes<HTMLDivElement> {
  config?: ISplitterHandle;
  active: boolean;
  disabled: boolean;
}

const Handle: React.FC<IHandleProps> = ({ config, active, disabled, ...attributes }) => {
  // refs
  const _handleClassName: string[] = ["handle"];
  if (config?.line ?? true) _handleClassName.push("has-line");
  if (active) _handleClassName.push("is-active");
  if (disabled) _handleClassName.push("is-disabled");

  // variables
  const grip = config?.grip ?? true;

  return (
    <div
      {...attributes}
      role="separator"
      tabIndex={disabled ? undefined : 0}
      aria-disabled={disabled || undefined}
      className={_handleClassName.join(" ")}
    >
      {grip && !disabled ? (
        <span className="grip">{grip === true ? <Icon icon="GripVertical" size={12} /> : grip}</span>
      ) : null}
    </div>
  );
};

Handle.displayName = "Splitter.Handle";
export default Handle;
