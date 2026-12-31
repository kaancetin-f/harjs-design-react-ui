"use client";

import React from "react";
import IProps from "./IProps";
import "../../../../assets/css/components/data-display/avatar/styles.css";
import useTranslation from "../../../../libs/core/application/hooks/useTranslation";
import IAvatarProps from "../IProps";
import Avatar from "../Avatar";
import IAvatarLocale from "../../../../libs/core/application/locales/avatar/IAvatarLocale";
import AvatarTR from "../../../../libs/core/application/locales/avatar/tr";
import AvatarEN from "../../../../libs/core/application/locales/avatar/en";
import { formatCount, splitAvatars } from "../helpers";

const AvatarGroup: React.FC<IProps> = ({ children, size = "md", max, config, className, ...attributes }) => {
  // refs
  const _groupClassName: string[] = ["har-avatar-group", `size-${size}`];
  if (className) _groupClassName.push(className);

  // hooks
  const { t } = useTranslation<IAvatarLocale>(String(config?.locale ?? "tr"), {
    tr: { ...AvatarTR },
    en: { ...AvatarEN },
  });

  // variables
  const avatars = React.Children.toArray(children).filter((child) =>
    React.isValidElement<IAvatarProps>(child),
  ) as React.ReactElement<IAvatarProps>[];
  const { visible, overflow } = splitAvatars(avatars.length, max);
  const moreLabel = formatCount(t("Avatar.More"), overflow);

  return (
    <div {...attributes} className={_groupClassName.join(" ")} role="group">
      {avatars.slice(0, visible).map((avatar) => React.cloneElement(avatar, { size, config, ...avatar.props }))}
      {overflow > 0 ? (
        <Avatar size={size} color="gray" initials={`+${overflow}`} name={moreLabel} config={config} />
      ) : null}
    </div>
  );
};

AvatarGroup.displayName = "Avatar.Group";
export default AvatarGroup;
