import type { ReactNode } from "react";

/** Örnek içindeki her parçanın altına ne gösterdiğini yazan kısa başlık (Caner audit: Badge/Chip). */
export function DemoItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <figure className="ds-demo-item">
      <div className="ds-demo-item-body">{children}</div>
      <figcaption>{label}</figcaption>
    </figure>
  );
}
