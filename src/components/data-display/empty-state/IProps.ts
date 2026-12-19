import type { HTMLAttributes, ReactNode } from "react";

export type EmptyStateIllustration = "inbox" | "search";

interface IProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Caner'in Figma illüstrasyonları (`inbox` boş, `search` sonuç yok) ya da özel bir düğüm. `null` gizler. */
  illustration?: EmptyStateIllustration | ReactNode;
  /** Body/md Strong başlık. */
  title?: ReactNode;
  /** Body/lg Text/secondary açıklama. */
  description?: ReactNode;
  /** Altta gösterilecek aksiyon, genellikle `size="sm"` Button. */
  action?: ReactNode;
}

export default IProps;
