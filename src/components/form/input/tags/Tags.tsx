"use client";

import React, { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import IProps from "./IProps";
import "../../../../assets/css/components/form/input/tags.css";
import Chip from "../../../data-display/chip";
import { Icon } from "../../../icons";
import Utils from "../../../../libs/infrastructure/shared/Utils";
import useTranslation from "../../../../libs/core/application/hooks/useTranslation";
import IInputLocale from "../../../../libs/core/application/locales/input/IInputLocale";
import InputTR from "../../../../libs/core/application/locales/input/tr";
import InputEN from "../../../../libs/core/application/locales/input/en";
import { InputTagRejection, InputTagRejectReason } from "../../../../libs/infrastructure/types";
import useValidationScroll from "../../../../libs/core/application/hooks/useValidationScroll";
import { convertToUpperCase } from "../helpers";
import {
  addTags,
  getTagKeys,
  highlightAfterRemoval,
  ITagRules,
  moveHighlight,
  removeTag,
  splitTags,
  updateTag,
} from "./helpers";

const DEFAULT_DELIMITER = ",";

const REJECT_MESSAGE: Record<InputTagRejectReason, keyof IInputLocale> = {
  max: "Input.Tags.Rejected.Max",
  duplicate: "Input.Tags.Rejected.Duplicate",
  invalid: "Input.Tags.Rejected.Invalid",
};

type Editing = { index: number; text: string; invalid?: boolean };

// Klavye odağı hep metin alanındadır; oklar etiketler üzerinde yalnızca vurguyu gezdirir.
const Tags = forwardRef<HTMLInputElement, IProps>(
  (
    {
      label,
      value,
      defaultValue,
      onChange,
      inputValue,
      defaultInputValue,
      onInputChange,
      max,
      sanitize = (text) => text.trim(),
      validate,
      onReject,
      onHighlight,
      tag,
      variant = "outlined",
      color = "gray",
      border = { radius: "4" },
      size = "md",
      upperCase,
      validation,
      config,
      name,
      required,
      placeholder,
      className,
      style,
      onKeyDown,
      onPaste,
      onBlur,
      onMouseDown,
      // Sınır etiket başınadır; metin alanına verilirse yapıştırılan ya da yazılan ayırıcıyı da engeller.
      maxLength,
      ...attributes
    },
    ref,
  ) => {
    // variables
    const { disabled, readOnly } = attributes;
    const delimiter = config?.delimiter ?? DEFAULT_DELIMITER;
    const isLocked = Boolean(disabled || readOnly);
    const isEditable = Boolean(config?.editable) && !isLocked;

    // refs
    const _input = useRef<HTMLInputElement>(null);
    const _editInput = useRef<HTMLInputElement>(null);
    const _root = useRef<HTMLDivElement>(null);
    // Düzenleme Enter/Escape ile bitince alanın blur olayı ikinci kez kaydetmesin.
    const _isEditing = useRef(false);
    const _initial = useRef({ tags: defaultValue ?? [], text: defaultInputValue ?? "" });

    // states
    const [innerTags, setInnerTags] = useState<string[]>(_initial.current.tags);
    const [innerText, setInnerText] = useState<string>(_initial.current.text);
    const [highlighted, setHighlighted] = useState<number | null>(null);
    const [editing, setEditing] = useState<Editing | null>(null);
    const [announcement, setAnnouncement] = useState("");

    // hooks
    const generatedId = useId();
    const { t } = useTranslation<IInputLocale>(String(config?.locale ?? "tr"), {
      tr: { ...InputTR },
      en: { ...InputEN },
    });
    useImperativeHandle(ref, () => _input.current as HTMLInputElement);
    useValidationScroll(_root, validation);

    // variables
    const tags = value ?? innerTags;
    const text = inputValue ?? innerText;
    // Controlled değer dışarıdan kısalırsa eski vurgu geçersiz kalır.
    const activeIndex = highlighted !== null && highlighted < tags.length ? highlighted : null;
    const tagKeys = getTagKeys(tags);
    const inputId = attributes.id ?? generatedId;
    const errorId = `${inputId}-error`;
    const isRequired = Boolean(required) || Boolean(validation);
    const isInvalid = Boolean(validation?.text) || (max !== undefined && tags.length > max);
    const isFull = max !== undefined && !config?.overflow && tags.length >= max;
    // label yoksa placeholder, alan doluyken çerçevenin üstüne çıkan etikettir (Input ile aynı).
    const isFloated = !label && Boolean(placeholder) && (tags.length > 0 || text.length > 0);
    const floatingText = `${placeholder ?? ""}${isRequired ? " *" : ""}`;
    const hasClear = config?.clear !== false && !isLocked && tags.length > 0;
    const requiredMessage = required && tags.length === 0 && text ? t("Input.Tags.Required") : "";
    const rules: ITagRules = {
      max,
      overflow: config?.overflow,
      duplicates: config?.duplicates,
      maxLength,
      sanitize: (candidate) => sanitize(upperCase ? convertToUpperCase(candidate) : candidate),
      validate,
    };

    let inputPlaceholder: string | undefined;
    if (label) inputPlaceholder = isFull ? undefined : placeholder;
    else if (placeholder && tags.length === 0) inputPlaceholder = floatingText;

    const _tagsClassName: string[] = [
      "har-input-tags",
      ...Utils.GetClassName(variant, undefined, isInvalid ? "red" : color, border, size, undefined, undefined),
    ];
    if (disabled) _tagsClassName.push("disabled");
    if (readOnly) _tagsClassName.push("read-only");
    if (className) _tagsClassName.push(className);

    // methods
    const changeTags = (next: string[]) => {
      if (next === tags) return;
      if (value === undefined) setInnerTags(next);
      onChange?.(next);
    };

    const changeText = (next: string) => {
      if (next === text) return;
      if (inputValue === undefined) setInnerText(next);
      onInputChange?.(next);
    };

    const highlight = (index: number | null, list: string[] = tags) => {
      if (index === highlighted && (index === null || list === tags)) return;
      setHighlighted(index);
      onHighlight?.(index === null ? undefined : { index, value: list[index] });
    };

    const highlightWithAnnouncement = (index: number | null) => {
      highlight(index);
      if (index === null) {
        setAnnouncement("");
        return;
      }

      let message: keyof IInputLocale = "Input.Tags.Highlighted";
      if (isLocked) message = "Input.Tags.Highlighted.ReadOnly";
      else if (isEditable) message = "Input.Tags.Highlighted.Editable";
      setAnnouncement(t(message, tags[index]));
    };

    const getRejectMessage = ({ value: rejected, reason }: InputTagRejection) => t(REJECT_MESSAGE[reason], rejected);

    // Adayları ekler; kabul edilmeyenleri çağırana döner ki metin alanda kalabilsin.
    const add = (candidates: string[]) => {
      const result = addTags(tags, candidates, rules);

      const messages = result.rejected.map(getRejectMessage);
      if (result.added.length > 0) messages.unshift(t("Input.Tags.Added", result.added.join(", ")));

      changeTags(result.tags);
      if (messages.length > 0) setAnnouncement(messages.join(" "));
      result.rejected.forEach((rejection) => onReject?.(rejection));

      return result.rejected;
    };

    const addText = () => {
      if (add([text]).length === 0) changeText("");
    };

    const remove = (index: number, key?: "Backspace" | "Delete") => {
      const next = removeTag(tags, index);

      changeTags(next);
      highlight(key ? highlightAfterRemoval(key, index, next.length) : null, next);
      setAnnouncement(t("Input.Tags.Removed", tags[index]));
    };

    const handleClear = () => {
      changeTags([]);
      changeText("");
      highlight(null, []);
      setAnnouncement(t("Input.Tags.Cleared"));
      // Düğme kaybolduğu için odak metin alanına taşınır.
      _input.current?.focus();
    };

    const startEditing = (index: number) => {
      if (!isEditable) return;
      _isEditing.current = true;
      highlight(null);
      setEditing({ index, text: tags[index] });
    };

    const stopEditing = (highlightIndex: number | null, list: string[], keepFocus: boolean) => {
      _isEditing.current = false;
      setEditing(null);
      if (!keepFocus) return;
      highlight(highlightIndex, list);
      _input.current?.focus();
    };

    const commitEditing = (keepFocus: boolean) => {
      if (!editing || !_isEditing.current) return;
      const result = updateTag(tags, editing.index, editing.text, rules);

      if (result.rejection) {
        setAnnouncement(getRejectMessage(result.rejection));
        onReject?.(result.rejection);
        // Klavyeyle kaydetmede düzeltme fırsatı verilir; alandan çıkılmışsa eski değer korunur.
        if (keepFocus) setEditing({ ...editing, invalid: true });
        else stopEditing(null, tags, false);
        return;
      }

      const isRemoved = result.tags.length < tags.length;
      if (isRemoved) setAnnouncement(t("Input.Tags.Removed", tags[editing.index]));
      else if (result.tags !== tags) setAnnouncement(t("Input.Tags.Updated", result.tags[editing.index]));

      changeTags(result.tags);
      stopEditing(isRemoved ? null : editing.index, result.tags, keepFocus);
    };

    const handleEditKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.nativeEvent.isComposing) return;

      if (event.key === "Enter") {
        event.preventDefault();
        commitEditing(true);
      } else if (event.key === "Escape") {
        // Escape yalnızca düzenlemeyi iptal eder; içinde bulunulan Modal kapanmaz.
        event.preventDefault();
        event.stopPropagation();
        if (!editing) return;
        stopEditing(null, tags, true);
        highlightWithAnnouncement(editing.index);
      }
    };

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      if (upperCase) event.target.value = convertToUpperCase(event.target.value);
      const next = event.target.value;
      const { data, inputType } = event.nativeEvent as InputEvent;

      highlight(null);

      // Ayırıcı tuştan değil girilen metinden okunur: mobil klavyelerde event.key güvenilir değildir.
      const isTyped = typeof data === "string" && inputType !== "insertFromPaste" && inputType !== "insertFromDrop";
      if (!isTyped || splitTags(data, delimiter).length === 1) {
        changeText(next);
        return;
      }

      const parts = splitTags(next, delimiter);
      const rest = parts.pop() ?? "";
      const rejected = add(parts);
      changeText(rejected.map((rejection) => rejection.value).join("") + rest);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || event.nativeEvent.isComposing) return;

      const { key, currentTarget } = event;
      const isCaretAtStart = currentTarget.selectionStart === 0 && currentTarget.selectionEnd === 0;
      const hasModifier = event.shiftKey || event.ctrlKey || event.altKey || event.metaKey;

      if (key === "Enter") {
        if (activeIndex !== null) {
          event.preventDefault();
          startEditing(activeIndex);
        } else if (!isLocked && text.trim()) {
          // Boş metinde Enter engellenmez; form her zamanki gibi gönderilir.
          event.preventDefault();
          addText();
        }
        return;
      }

      if (key === "Escape" && activeIndex !== null) {
        event.preventDefault();
        event.stopPropagation();
        highlightWithAnnouncement(null);
        return;
      }

      if (hasModifier) return;

      if (key === "Backspace" || key === "Delete") {
        if (isLocked) return;

        if (activeIndex !== null) {
          event.preventDefault();
          remove(activeIndex, key);
        } else if (key === "Backspace" && text === "" && tags.length > 0 && !event.repeat) {
          // Basılı tutulan Backspace metni bitirince etiketleri silmeye devam etmesin.
          event.preventDefault();
          remove(tags.length - 1);
        }
        return;
      }

      if (!isCaretAtStart) return;
      const next = moveHighlight(key, activeIndex, tags.length);
      if (next === undefined) return;
      event.preventDefault();
      highlightWithAnnouncement(next);
    };

    const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
      onPaste?.(event);
      if (event.defaultPrevented || isLocked || config?.paste === false) return;

      // Ayırıcı içermeyen metin olağan biçimde alana yapışır.
      const parts = splitTags(event.clipboardData.getData("text"), delimiter);
      if (parts.length === 1) return;

      event.preventDefault();
      highlight(null);
      add(parts);
    };

    const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
      onBlur?.(event);
      // Odak bileşenin içinde kaldıysa ya da yalnızca pencere değiştiyse alandan çıkılmamıştır.
      if (_root.current?.contains(event.relatedTarget)) return;
      if (document.activeElement === event.currentTarget) return;

      highlight(null);
      if (isLocked || !text) return;
      if (config?.blur === "add") addText();
      else if (config?.blur === "clear") changeText("");
    };

    const handleFieldMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
      const target = event.target as HTMLElement;
      if (disabled || target.closest("input")) return;

      // Etikete ya da boşluğa basmak odağı metin alanından almaz (aksi halde blur davranışı tetiklenirdi).
      event.preventDefault();
      if (!target.closest("button")) _input.current?.focus();
    };

    // useEffects
    // Düzenleme açılınca alan odaklanır ve metni seçilir
    useEffect(() => {
      if (editing?.index === undefined) return;
      _editInput.current?.focus();
      _editInput.current?.select();
    }, [editing?.index]);

    // required: yazılıp eklenmemiş metin, etiket yokken formun gönderilmesine yetmez
    useEffect(() => {
      const input = _input.current;
      if (!input || !requiredMessage) return;

      input.setCustomValidity(requiredMessage);
      return () => input.setCustomValidity("");
    }, [requiredMessage]);

    // Form sıfırlanınca uncontrolled değerler başlangıca döner
    useEffect(() => {
      const form = _input.current?.form;
      if (!form) return;

      const handleReset = () => {
        setInnerTags(_initial.current.tags);
        setInnerText(_initial.current.text);
        setHighlighted(null);
      };

      form.addEventListener("reset", handleReset);
      return () => form.removeEventListener("reset", handleReset);
    }, [attributes.form]);

    // variables
    const requiredMark = isRequired ? (
      <span className="required" aria-hidden="true">
        {" *"}
      </span>
    ) : null;

    return (
      <div ref={_root} className={_tagsClassName.join(" ")} style={style}>
        {label ? (
          <label className="label" htmlFor={inputId}>
            {label}
            {requiredMark}
          </label>
        ) : null}

        <div className="field" onMouseDown={handleFieldMouseDown}>
          {isFloated ? (
            <label className="placeholder" htmlFor={inputId}>
              {placeholder}
              {requiredMark}
            </label>
          ) : null}

          <div className="items">
            {tags.length > 0 ? (
              <ul className="tags" role="list" aria-label={label ?? placeholder ?? t("Input.Tags.Label")}>
                {tags.map((item, index) => {
                  if (editing?.index === index)
                    return (
                      <li key={tagKeys[index]}>
                        <input
                          ref={_editInput}
                          className="edit"
                          value={editing.text}
                          size={Math.max(editing.text.length, 1)}
                          maxLength={maxLength}
                          autoComplete="off"
                          aria-label={t("Input.Tags.Edit", item)}
                          aria-invalid={editing.invalid || undefined}
                          onChange={(event) => {
                            if (upperCase) event.target.value = convertToUpperCase(event.target.value);
                            setEditing({ index, text: event.target.value });
                          }}
                          onKeyDown={handleEditKeyDown}
                          onBlur={() => commitEditing(false)}
                        />
                      </li>
                    );

                  const appearance = typeof tag === "function" ? tag(item, index) : tag;

                  return (
                    <li
                      key={tagKeys[index]}
                      className={activeIndex === index ? "highlighted" : undefined}
                      onClick={disabled ? undefined : () => highlightWithAnnouncement(index)}
                      onDoubleClick={() => startEditing(index)}
                    >
                      <Chip
                        variant={appearance?.variant ?? "outlined"}
                        color={appearance?.color ?? "primary"}
                        size={appearance?.size ?? size}
                        border={appearance?.border ?? { radius: "full" }}
                        icon={appearance?.icon}
                        text={item}
                        // Sekme sırasını uzatmaz; klavyede silme ok tuşları ve Backspace/Delete ile yapılır.
                        config={{ delete: { label: t("Input.Tags.Delete", item), tabIndex: -1 } }}
                        {...(!isLocked && { onDelete: () => remove(index) })}
                      />
                    </li>
                  );
                })}
              </ul>
            ) : null}

            <input
              autoComplete="off"
              {...attributes}
              ref={_input}
              id={inputId}
              className="text"
              value={text}
              placeholder={inputPlaceholder}
              required={required && tags.length === 0}
              aria-invalid={isInvalid || attributes["aria-invalid"]}
              aria-describedby={
                [attributes["aria-describedby"], validation?.text ? errorId : undefined].filter(Boolean).join(" ") ||
                undefined
              }
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              onBlur={handleBlur}
              onMouseDown={(event) => {
                onMouseDown?.(event);
                highlight(null);
              }}
            />
          </div>

          {hasClear ? (
            <button type="button" className="clear" aria-label={t("Input.Tags.Clear")} onClick={handleClear}>
              <Icon icon="X" size={16} />
            </button>
          ) : null}
        </div>

        {/* Form gönderiminde her etiket aynı adla ayrı bir değerdir: formData.getAll(name) */}
        {name
          ? tags.map((item, index) => (
              <input
                key={tagKeys[index]}
                type="hidden"
                name={name}
                value={item}
                form={attributes.form}
                disabled={disabled}
              />
            ))
          : null}

        <span className="sr-only" role="status">
          {announcement}
        </span>

        {validation?.text ? (
          <span id={errorId} className="har-validation-text">
            {validation.text}
          </span>
        ) : null}
      </div>
    );
  },
);

Tags.displayName = "Input.Tags";
export default Tags;
