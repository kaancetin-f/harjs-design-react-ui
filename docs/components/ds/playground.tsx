"use client";

import { useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ExampleView } from "@/components/example-view";
import { useDocsLayout } from "@/components/shell";
import { CloseIcon } from "@/components/ds/icons";
import { Checkbox, Input, Select } from "@/lib/ui";
import { playgrounds, type Field, type Values } from "@/components/ds/playgrounds";

// Component Options alanları tarayıcı varsayılanı yerine kütüphanenin kendi bileşenleriyle çizilir.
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
      <div className="ds-option ds-option--check">
        <Checkbox label={field.label} checked={value === true} onChange={(event) => onChange(event.target.checked)} />
      </div>
    );
  }

  if (field.type === "select") {
    const options = field.options.map((option) => ({ value: option, text: option }));
    return (
      <div className="ds-option">
        <span>{field.label}</span>
        <Select
          options={options}
          value={options.find((option) => option.value === String(value))}
          onChange={(option) => option && onChange(String(option.value))}
          config={{ clear: false }}
        />
      </div>
    );
  }

  return (
    <div className="ds-option">
      <span>{field.label}</span>
      <Input value={String(value)} maxLength={60} onChange={(event) => onChange(event.target.value)} />
    </div>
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
