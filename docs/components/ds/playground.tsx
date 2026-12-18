"use client";

import { useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ExampleView } from "@/components/example-view";
import { useDocsLayout } from "@/components/shell";
import { CaretDownIcon, CloseIcon } from "@/components/ds/icons";
import { playgrounds, type Field, type Values } from "@/components/ds/playgrounds";

function OptionField({
  field,
  value,
  onChange,
}: {
  field: Field;
  value: string | boolean;
  onChange: (value: string | boolean) => void;
}) {
  if (field.type === "checkbox") {
    return (
      <label className="ds-option ds-option--check">
        <input type="checkbox" checked={value === true} onChange={(event) => onChange(event.target.checked)} />
        <span>{field.label}</span>
      </label>
    );
  }

  return (
    <label className="ds-option">
      <span>{field.label}</span>
      {field.type === "select" ? (
        <span className="ds-select">
          <select value={String(value)} onChange={(event) => onChange(event.target.value)}>
            {field.options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <CaretDownIcon />
        </span>
      ) : (
        <input value={String(value)} maxLength={60} onChange={(event) => onChange(event.target.value)} />
      )}
    </label>
  );
}

// Sayfanın üstündeki canlı örnek: Caner'in sitesindeki gibi sağdaki Component Options paneliyle yönetilir.
export function Playground({ slug }: { slug: string }) {
  // variables
  const definition = playgrounds[slug];

  // states
  const [values, setValues] = useState<Values>(() => definition?.defaults ?? {});

  // hooks
  const { optionsSlot, optionsOpen, setOptionsOpen } = useDocsLayout();

  if (!definition) return null;

  // variables
  const visibleFields = definition.fields.filter((field) => !field.when || field.when(values));
  const preview: ReactNode = definition.render(values);
  const code = definition.code(values);

  return (
    <>
      <ExampleView
        code={code}
        label={`${definition.title} preview`}
        hasOptions
        onReset={() => setValues(definition.defaults)}
      >
        <div className="ds-playground">{preview}</div>
      </ExampleView>

      {optionsSlot
        ? createPortal(
            <aside
              id="ds-options"
              className="ds-options"
              aria-label="Component options"
              aria-hidden={!optionsOpen}
              inert={!optionsOpen}
            >
              <button
                type="button"
                className="ds-icon-button ds-options-close"
                aria-label="Close options"
                onClick={() => setOptionsOpen(false)}
              >
                <CloseIcon />
              </button>
              <h2>Component Options</h2>
              {definition.note ? <p className="ds-options-note">{definition.note}</p> : null}
              <form className="ds-options-form" onSubmit={(event) => event.preventDefault()}>
                {visibleFields.map((field) => (
                  <OptionField
                    key={field.name}
                    field={field}
                    value={values[field.name] ?? ""}
                    onChange={(value) => setValues((current) => ({ ...current, [field.name]: value }))}
                  />
                ))}
              </form>
            </aside>,
            optionsSlot,
          )
        : null}
    </>
  );
}
