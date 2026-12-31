"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Props, { ValidationError } from "./Props";
import "../../../assets/css/components/form/upload/styles.css";
import { MimeTypes, UploadProgress } from "../../../libs/infrastructure/types";
import Dropzone from "./Dropzone";
import Button from "../button";
import List from "./List";
import Utils from "../../../libs/infrastructure/shared/Utils";
import useValidationScroll from "../../../libs/core/application/hooks/useValidationScroll";
import { areSameFiles } from "./helpers";
import { Icon } from "../../icons";
import useTranslation from "../../../libs/core/application/hooks/useTranslation";
import IUploadLocale from "../../../libs/core/application/locales/upload/IUploadLocale";
import UploadTR from "../../../libs/core/application/locales/upload/tr";
import UploadEN from "../../../libs/core/application/locales/upload/en";

const Upload: React.FC<Props> = ({
  text,
  files,
  onChange,
  allowedTypes,
  maxSize,
  type = "list",
  direction,
  size,
  color = "primary",
  fullWidth,
  multiple,
  progress: controlledProgress,
  onRequest,
  disabled,
  validation,
  config,
}) => {
  // refs
  const _input = useRef<HTMLInputElement>(null);
  const _upload = useRef<HTMLDivElement>(null);
  const _requestedFiles = useRef<Set<string>>(new Set());

  // states
  const [className, setClassName] = useState<string[]>(["button"]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>(files);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [internalProgress, setInternalProgress] = useState<UploadProgress>({});

  // hooks
  const { t } = useTranslation<IUploadLocale>(String(config?.locale ?? "tr"), {
    tr: { ...UploadTR },
    en: { ...UploadEN },
  });
  useValidationScroll(_upload, validation);

  // variables
  const progress: UploadProgress = { ...internalProgress, ...controlledProgress };
  const triggerColor = !Utils.IsNullOrEmpty(validation?.text) ? "red" : color;
  const resolvedDirection = direction ?? (type === "grid" ? "row" : "column");
  const helpText = [
    allowedTypes?.map((allowedType) => allowedType.split("/")[1].toLocaleUpperCase()).join(", "),
    maxSize ? t("Upload.Dropzone.MaxSize", maxSize) : undefined,
  ]
    .filter(Boolean)
    .join(" · ");

  // methods
  const openFilePicker = useCallback(() => {
    if (disabled) return;
    _input.current?.click();
  }, [disabled]);

  const handleFileChange = useCallback(
    (nextFiles: FileList | null) => {
      const incoming = Array.from(nextFiles ?? []);

      setSelectedFiles((prev) => {
        if (!multiple) return incoming;

        const previousFileNames = prev.map((file) => file.name);
        const uniqueIncoming = incoming.filter((file) => !previousFileNames.includes(file.name));

        return [...prev, ...uniqueIncoming];
      });

      if (_input.current) _input.current.value = "";
    },
    [multiple],
  );

  const handleFileRemove = useCallback((fileToRemove: File) => {
    _requestedFiles.current.delete(fileToRemove.name);

    setInternalProgress((prev) => {
      const next = { ...prev };
      delete next[fileToRemove.name];
      return next;
    });

    setSelectedFiles((prev) => {
      const next = prev.filter((file) => file.name !== fileToRemove.name);

      if (next.length === 0) setClassName((classes) => classes.filter((item) => item !== "has-file"));

      return next;
    });
  }, []);

  const collectValidationErrors = useCallback(
    (nextFiles: File[]) => {
      const errors: ValidationError[] = [];
      const invalidNames: string[] = [];

      nextFiles.forEach((file) => {
        if (allowedTypes && !allowedTypes.includes(file.type as MimeTypes)) {
          errors.push({ fileName: file.name, message: t("Upload.Error.Type") });
          invalidNames.push(file.name);
        }

        if (maxSize && file.size > maxSize * 1024 * 1024) {
          errors.push({ fileName: file.name, message: t("Upload.Error.Size") });
          invalidNames.push(file.name);
        }
      });

      return { errors, invalidNames: Array.from(new Set(invalidNames)) };
    },
    // t yalnızca locale değişince değişir, config.locale bağımlılığı yeterli
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [allowedTypes, maxSize, config?.locale],
  );

  const handleFileToBase64 = useCallback((file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        if (reader.result && typeof reader.result === "string") {
          resolve(reader.result);
        } else {
          reject(new Error("Failed to read the file"));
        }
      };
      reader.onerror = reject;

      reader.readAsDataURL(file);
    });
  }, []);

  const runCustomRequest = useCallback(
    (file: File) => {
      if (!onRequest || _requestedFiles.current.has(file.name)) return;

      _requestedFiles.current.add(file.name);

      setInternalProgress((prev) => ({
        ...prev,
        [file.name]: { percent: 0, status: "uploading" },
      }));

      const settle = (updater: (prev: UploadProgress) => UploadProgress) => {
        setInternalProgress(updater);
      };

      void Promise.resolve(
        onRequest({
          file,
          onProgress: (percent) => {
            settle((prev) => ({
              ...prev,
              [file.name]: {
                percent: Math.min(100, Math.max(0, percent)),
                status: "uploading",
              },
            }));
          },
          onSuccess: () => {
            settle((prev) => ({
              ...prev,
              [file.name]: { percent: 100, status: "success" },
            }));
          },
          onError: () => {
            settle((prev) => ({
              ...prev,
              [file.name]: {
                percent: prev[file.name]?.percent ?? 0,
                status: "error",
              },
            }));
          },
        }),
      ).catch(() => {
        settle((prev) => ({
          ...prev,
          [file.name]: {
            percent: prev[file.name]?.percent ?? 0,
            status: "error",
          },
        }));
      });
    },
    [onRequest],
  );

  const handleDrag = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      event.stopPropagation();
      if (disabled) return;

      if (event.type === "dragenter" || event.type === "dragover") {
        setClassName((prev) => (prev.includes("dragging") ? prev : [...prev, "dragging"]));
      } else {
        setClassName((prev) => prev.filter((item) => item !== "dragging"));
      }
    },
    [disabled],
  );

  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      event.stopPropagation();
      if (disabled) return;

      const dropped = event.dataTransfer.files;
      if (dropped && dropped.length > 0) handleFileChange(dropped);

      setClassName((prev) => prev.filter((item) => item !== "dragging"));
    },
    [disabled, handleFileChange],
  );

  const renderUploadFile = (params: { children: React.ReactNode }) => {
    const classes = ["har-upload", triggerColor];

    if (disabled) classes.push("disabled");
    if (!Utils.IsNullOrEmpty(validation?.text)) classes.push("invalid");

    return (
      <div ref={_upload} className={classes.filter(Boolean).join(" ")}>
        <input
          ref={_input}
          type="file"
          accept={allowedTypes?.join(",")}
          onChange={(event) => handleFileChange(event.target.files)}
          multiple={multiple}
          disabled={disabled}
        />

        {params.children}

        {validation?.text && <span className="har-validation-text">{validation.text}</span>}
      </div>
    );
  };

  // useEffects
  useEffect(() => {
    let isMounted = true;

    (async () => {
      const dataTransfer = new DataTransfer();
      const fileFormData = new FormData();
      const { errors, invalidNames } = collectValidationErrors(selectedFiles);

      setValidationErrors(errors);

      if (!_input.current) return;

      if (selectedFiles.length === 0) {
        _input.current.files = dataTransfer.files;
        onChange(fileFormData, [], [], false);
        setInternalProgress({});
        _requestedFiles.current.clear();
        return;
      }

      selectedFiles.forEach((file) => dataTransfer.items.add(file));
      _input.current.files = dataTransfer.files;

      const validFiles = selectedFiles.filter((file) => !invalidNames.includes(file.name));
      validFiles.forEach((file) => fileFormData.append("file", file));

      const base64Array = await Promise.all(validFiles.map((file) => handleFileToBase64(file)));

      if (!isMounted) return;

      onChange(fileFormData, selectedFiles, base64Array, invalidNames.length > 0);

      if (onRequest) validFiles.forEach((file) => runCustomRequest(file));

      setClassName((prev) => (prev.includes("has-file") ? prev : [...prev, "has-file"]));
    })();

    return () => {
      isMounted = false;
    };
  }, [selectedFiles]);

  useEffect(() => {
    if (areSameFiles(files, selectedFiles)) return;
    setSelectedFiles(files);
  }, [files]);

  useEffect(() => {
    if (type === "dropzone") {
      setClassName((prev) => (prev.includes("dropzone") ? prev : [...prev, "dropzone"]));
    }
  }, [type]);

  switch (type) {
    case "list":
    case "grid":
      return renderUploadFile({
        children: (
          <>
            <Button
              type="button"
              variant="outlined"
              color={triggerColor}
              icon={{ element: <Icon icon="Upload" size={16} /> }}
              onClick={openFilePicker}
              fullWidth={fullWidth}
              size={size}
              disabled={disabled}
            >
              {text && <span>{text}</span>}
            </Button>

            {selectedFiles.length > 0 && (
              <List
                type={type}
                direction={resolvedDirection}
                selectedFiles={selectedFiles}
                validationErrors={validationErrors}
                progress={progress}
                locale={config?.locale}
                handleFileRemove={handleFileRemove}
              />
            )}
          </>
        ),
      });
    case "dropzone":
      return renderUploadFile({
        children: (
          <div className="har-upload-button">
            <div
              className={className.join(" ")}
              role={selectedFiles.length === 0 ? "button" : undefined}
              tabIndex={selectedFiles.length === 0 && !disabled ? 0 : undefined}
              aria-disabled={disabled || undefined}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={openFilePicker}
              onKeyDown={(event) => {
                if (selectedFiles.length > 0 || (event.key !== "Enter" && event.key !== " ")) return;
                event.preventDefault();
                openFilePicker();
              }}
            >
              <Dropzone
                selectedFiles={selectedFiles}
                validationErrors={validationErrors}
                progress={progress}
                locale={config?.locale}
                handleFileToBase64={handleFileToBase64}
                handleFileRemove={handleFileRemove}
              />

              {/* Figma Upload Dropzone: ikon, başlık, "veya dosya seçin" ve izin verilen tür / boyut bilgisi */}
              {selectedFiles.length === 0 && (
                <div className="upload">
                  <Icon icon="Upload" size={32} />

                  <div className="copy">
                    {text && <span className="title">{text}</span>}
                    <span className="action">
                      {t("Upload.Dropzone.Or")} <strong>{t("Upload.Dropzone.Choose")}</strong>
                    </span>
                    {helpText && <span className="help">{helpText}</span>}
                  </div>
                </div>
              )}
            </div>
          </div>
        ),
      });
    default:
      return null;
  }
};

Upload.displayName = "Upload";

export type { ValidationError } from "./Props";
export default Upload;
