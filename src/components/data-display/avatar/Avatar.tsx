"use client";

import React, { useEffect, useState } from "react";
import IProps from "./IProps";
import "../../../assets/css/components/data-display/avatar/styles.css";
import useTranslation from "../../../libs/core/application/hooks/useTranslation";
import { Icon } from "../../icons";
import Utils from "../../../libs/infrastructure/shared/Utils";
import IAvatarLocale from "../../../libs/core/application/locales/avatar/IAvatarLocale";
import AvatarTR from "../../../libs/core/application/locales/avatar/tr";
import AvatarEN from "../../../libs/core/application/locales/avatar/en";
import { getInitials } from "./helpers";

// Caner: kullanıcı ikonu Sm 12 / Md 16 / Lg 20px.
const ICON_SIZE = { sm: 12, md: 16, lg: 20 } as const;

const Avatar: React.FC<IProps> = ({
  src,
  name,
  initials,
  size = "md",
  color = "gray",
  status,
  config,
  className,
  style,
  ...attributes
}) => {
  // states
  const [failed, setFailed] = useState(false);

  // hooks
  const locale = String(config?.locale ?? "tr");
  const { t } = useTranslation<IAvatarLocale>(locale, {
    tr: { ...AvatarTR },
    en: { ...AvatarEN },
  });

  // variables
  const text = initials ?? getInitials(name, locale);
  const content = src && !failed ? "photo" : text ? "initials" : "icon";
  const statusLabel = status ? t(`Avatar.Status.${status}`) : undefined;
  const label = [name ?? text, statusLabel].filter(Boolean).join(", ");

  // refs -> Class names
  const _avatarClassName: string[] = [
    "har-avatar",
    ...Utils.GetClassName(undefined, undefined, content === "photo" ? "gray" : color, undefined, size, undefined, undefined),
    `content-${content}`,
  ];
  if (className) _avatarClassName.push(className);

  // useEffects
  // Yeni görsel adresi gelince önceki yükleme hatasını sıfırla.
  useEffect(() => setFailed(false), [src]);

  return (
    <span
      {...attributes}
      className={_avatarClassName.join(" ")}
      style={style}
      role="img"
      aria-label={label || undefined}
    >
      {content === "photo" ? <img src={src} alt="" onError={() => setFailed(true)} /> : null}
      {content === "initials" ? <span className="initials" aria-hidden>{text}</span> : null}
      {content === "icon" ? <Icon icon="User" size={ICON_SIZE[size]} /> : null}
      {status ? <span className={`status ${status}`} aria-hidden /> : null}
    </span>
  );
};

Avatar.displayName = "Avatar";
export default Avatar;
