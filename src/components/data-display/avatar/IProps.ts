import type { HTMLAttributes } from "react";

export type AvatarSize = "sm" | "md" | "lg";
export type AvatarColor = "gray" | "primary";
export type AvatarStatus = "online" | "away" | "busy";

interface IProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children" | "color"> {
  /** Görsel adresi. Yüklenemezse baş harflere, o da yoksa kullanıcı ikonuna düşer. */
  src?: string;
  /** Kişinin adı: erişilebilir ad ve baş harfler buradan üretilir. */
  name?: string;
  /** Baş harfleri elle vermek için. */
  initials?: string;
  /** Sm 24, Md 32, Lg 40px. */
  size?: AvatarSize;
  /** Baş harf ve ikon zemininin tonu: Neutral (`gray`) ya da Brand (`primary`). Fotoğraf her zaman Neutral'dır. */
  color?: AvatarColor;
  /** Sağ alttaki durum noktası. */
  status?: AvatarStatus;
  config?: {
    locale?: Intl.LocalesArgument;
  };
}

export default IProps;
