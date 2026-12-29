import React from "react";
import Tooltip from "../../feedback/tooltip";

interface IThumbProps extends React.HTMLAttributes<HTMLDivElement> {
  active: boolean;
  icon?: React.ReactNode;
  /** Verilirse değer Tooltip içinde gösterilir. */
  tooltip?: { text: string; open: boolean; side: "top" | "right" };
}

const Thumb = React.forwardRef<HTMLDivElement, IThumbProps>(({ active, icon, tooltip, ...attributes }, ref) => {
  // refs
  const _thumbClassName: string[] = ["thumb"];
  if (active) _thumbClassName.push("is-active");

  // variables
  const handle = (
    <span className="handle">
      {icon ? (
        <span className="icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
    </span>
  );

  return (
    <div {...attributes} ref={ref} role="slider" className={_thumbClassName.join(" ")}>
      {tooltip ? (
        <Tooltip text={tooltip.text} open={tooltip.open} direction={tooltip.side}>
          {handle}
        </Tooltip>
      ) : (
        handle
      )}
    </div>
  );
});

Thumb.displayName = "Slider.Thumb";
export default Thumb;
