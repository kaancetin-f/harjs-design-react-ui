"use client";

import React from "react";
import IProps, { ChipImage } from "./IProps";
import "../../../assets/css/components/data-display/chip/styles.css";
import Utils from "../../../libs/infrastructure/shared/Utils";
import { Icon } from "../../icons";
import useTranslation from "../../../libs/core/application/hooks/useTranslation";
import IChipLocale from "../../../libs/core/application/locales/chip/IChipLocale";
import ChipTR from "../../../libs/core/application/locales/chip/tr";
import ChipEN from "../../../libs/core/application/locales/chip/en";

// Tekil görseli diziye çevir; yoksa boş dizi dön.
const toImageList = (image?: ChipImage | ChipImage[]) => (image ? (Array.isArray(image) ? image : [image]) : []);

const ChipAvatar = ({ image }: { image: ChipImage }) => (
  <span className="image">
    <img src={image.src} alt={image.alt ?? ""} style={{ objectFit: image.fit ?? "cover" }} loading="lazy" />
  </span>
);

ChipAvatar.displayName = "Chip.Avatar";

const Chip: React.FC<IProps> = ({
  variant = "outlined",
  color = "primary",
  customColor,
  text,
  border = { radius: "full" },
  size = "md",
  icon,
  image,
  upperCase,
  fontWeight,
  onDelete,
  config,
}) => {
  // hooks
  const { t } = useTranslation<IChipLocale>(String(config?.locale ?? "tr"), {
    tr: { ...ChipTR },
    en: { ...ChipEN },
  });

  // variables
  const images = toImageList(image);
  const startImage = images.find((item) => (item.position ?? "start") === "start");
  const endImage = images.find((item) => item.position === "end");
  const iconPosition = icon?.position ?? "start";

  // refs
  const _chipClassName: string[] = [
    "har-chip",
    ...Utils.GetClassName(variant, undefined, color, border, size, undefined, undefined),
  ];
  if (fontWeight) _chipClassName.push(`font-weight-${fontWeight}`);
  if (onDelete) _chipClassName.push("deletable");
  if (startImage) _chipClassName.push("has-image-start");
  if (endImage) _chipClassName.push("has-image-end");

  return (
    <div
      className={_chipClassName.join(" ")}
      {...(customColor && {
        style: {
          backgroundColor: customColor,
          color: "var(--black)",
        },
      })}
    >
      {startImage ? <ChipAvatar image={startImage} /> : null}
      {icon?.element && iconPosition === "start" ? <span className="icon">{icon.element}</span> : null}
      <span className="label">{upperCase ? text.toLocaleUpperCase() : text}</span>
      {icon?.element && iconPosition === "end" ? <span className="icon">{icon.element}</span> : null}
      {endImage ? <ChipAvatar image={endImage} /> : null}

      {onDelete && (
        <button
          type="button"
          className="har-chip-delete"
          aria-label={config?.delete?.label ?? t("Chip.Delete")}
          tabIndex={config?.delete?.tabIndex}
          onClick={(event) => {
            // Silme, chip'in kendi tıklamasını tetiklemesin.
            event.stopPropagation();
            onDelete(event);
          }}
        >
          <Icon icon="X" size={12} />
        </button>
      )}
    </div>
  );
};

Chip.displayName = "Chip";
export default Chip;
