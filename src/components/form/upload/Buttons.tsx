"use client";

import React, { memo } from "react";
import useTranslation from "../../../libs/core/application/hooks/useTranslation";
import Button from "../button";
import { openFilePreview } from "./helpers";
import { Icon } from "../../icons";
import IUploadLocale from "../../../libs/core/application/locales/upload/IUploadLocale";
import UploadTR from "../../../libs/core/application/locales/upload/tr";
import UploadEN from "../../../libs/core/application/locales/upload/en";

interface IProps {
  selectedFile: File;
  locale?: Intl.LocalesArgument;
  actions?: ("download" | "preview" | "remove")[];
  handleFileRemove: (fileToRemove: File) => void;
}

// Figma Upload File Item: aksiyonlar ortak Icon Button (Sm, Ghost) ile gösterilir; silme Danger rengindedir.
const Buttons = ({ selectedFile, locale, actions = ["download", "preview", "remove"], handleFileRemove }: IProps) => {
  // hooks
  const { t } = useTranslation<IUploadLocale>(String(locale ?? "tr"), {
    tr: { ...UploadTR },
    en: { ...UploadEN },
  });

  return (
    <div className="buttons">
      {actions.includes("download") && (
        <Button
          variant="borderless"
          color="gray"
          type="button"
          size="sm"
          shape="square"
          aria-label={t("Upload.Action.Download", selectedFile.name)}
          icon={{ element: <Icon icon="Download" size={16} /> }}
          onClick={(event) => {
            event.stopPropagation();

            // Seçili dosyayı tarayıcı üzerinden indir.
            const url = window.URL.createObjectURL(selectedFile);
            const anchor = document.createElement("a");

            anchor.href = url;
            anchor.download = selectedFile.name;
            anchor.click();

            window.URL.revokeObjectURL(url);
          }}
        />
      )}

      {actions.includes("preview") && (
        <Button
          variant="borderless"
          color="gray"
          type="button"
          size="sm"
          shape="square"
          aria-label={t("Upload.Action.Preview", selectedFile.name)}
          icon={{ element: <Icon icon="Eye" size={16} /> }}
          onClick={(event) => {
            event.stopPropagation();
            openFilePreview(selectedFile);
          }}
        />
      )}

      {actions.includes("remove") && (
        <Button
          variant="borderless"
          color="red"
          type="button"
          size="sm"
          shape="square"
          aria-label={t("Upload.Action.Remove", selectedFile.name)}
          icon={{ element: <Icon icon="Trash" size={16} /> }}
          onClick={(event) => {
            event.stopPropagation();
            handleFileRemove(selectedFile);
          }}
        />
      )}
    </div>
  );
};

Buttons.displayName = "Buttons";

export default memo(Buttons);
