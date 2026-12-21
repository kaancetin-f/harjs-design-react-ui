import type { HTMLAttributes, ReactElement } from "react";
import IAvatarProps, { AvatarSize } from "../IProps";

interface IProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactElement<IAvatarProps> | ReactElement<IAvatarProps>[];
  /** Tüm avatarlara uygulanır; avatarın kendi değeri önceliklidir. */
  size?: AvatarSize;
  /** En fazla kaç avatar görüneceği; kalanlar `+N` avatarında sayılır. */
  max?: number;
  config?: {
    locale?: Intl.LocalesArgument;
  };
}

export default IProps;
