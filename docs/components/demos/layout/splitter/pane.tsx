import type { ReactNode } from "react";

/** Demo panellerinin ortalanmış içeriği. */
export function Pane({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: "grid", placeItems: "center", boxSizing: "border-box", height: "100%", padding: 16, textAlign: "center" }}>
      {children}
    </div>
  );
}
