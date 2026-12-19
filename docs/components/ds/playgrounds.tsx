"use client";

import { useState, type ReactNode } from "react";
import {
  Alert,
  Badge,
  Button,
  Checkbox,
  Chip,
  Icon,
  Input,
  Progress,
  Radio,
  Select,
  Spinner,
  Switch,
  Tabs,
} from "@/lib/ui";

export type Values = Record<string, string | boolean>;

export type Field =
  | { name: string; label: string; type: "select"; options: string[]; when?: (v: Values) => boolean }
  | { name: string; label: string; type: "text"; when?: (v: Values) => boolean }
  | { name: string; label: string; type: "checkbox"; when?: (v: Values) => boolean };

export type PlaygroundDefinition = {
  title: string;
  note?: string;
  fields: Field[];
  defaults: Values;
  render: (v: Values) => ReactNode;
  code: (v: Values) => string;
};

type Variant = "filled" | "surface" | "surface-borderless" | "outlined" | "dashed" | "borderless";
type Size = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
type Radius = "0" | "2" | "4" | "6" | "8" | "12" | "16" | "20" | "40" | "full";
type Color = "primary" | "blue" | "purple" | "pink" | "red" | "orange" | "yellow" | "green" | "teal" | "cyan" | "gray" | "white";
type Status = "primary" | "secondary" | "success" | "danger" | "warning" | "information";

const SIZES: Size[] = ["xs", "sm", "md", "lg", "xl", "2xl"];
const RADII: Radius[] = ["0", "2", "4", "6", "8", "12", "16", "20", "40", "full"];
const COLORS: Color[] = ["blue", "purple", "pink", "red", "orange", "yellow", "green", "teal", "cyan", "gray"];
const VARIANTS: Variant[] = ["filled", "surface", "surface-borderless", "outlined", "dashed", "borderless"];

const s = (v: Values, key: string) => String(v[key] ?? "");
const attr = (name: string, value: string, fallback?: string) =>
  value && value !== fallback ? ` ${name}="${value}"` : "";
const flag = (name: string, on: unknown) => (on === true ? ` ${name}` : "");
const radiusAttr = (radius: string, fallback = "4") =>
  radius && radius !== fallback ? ` border={{ radius: "${radius}" }}` : "";

const matrix = (rows: string[], cols: string[], cell: (row: string, col: string) => ReactNode) => (
  <div className="ds-matrix" style={{ gridTemplateColumns: `auto repeat(${cols.length}, minmax(0, 1fr))` }}>
    <span className="ds-matrix-head">Variant</span>
    {cols.map((col) => (
      <span key={col} className="ds-matrix-head">
        {col}
      </span>
    ))}
    {rows.map((row) => (
      <div key={row} className="ds-matrix-row">
        <span className="ds-matrix-label">{row}</span>
        {cols.map((col) => (
          <div key={col} className="ds-matrix-cell">
            {cell(row, col)}
          </div>
        ))}
      </div>
    ))}
  </div>
);

// #region Form
// Figma Color ekseni: Brand (primary), Neutral (gray), Danger (red).
const BUTTON_COLORS: Color[] = ["primary", "gray", "red"];

const button: PlaygroundDefinition = {
  title: "Button",
  note: "These settings apply to all button examples.",
  fields: [
    { name: "size", label: "Size", type: "select", options: SIZES },
    { name: "state", label: "State", type: "select", options: ["default", "disabled", "loading"] },
    { name: "radius", label: "Radius", type: "select", options: RADII },
    { name: "text", label: "Text", type: "text" },
    { name: "leading", label: "Show Leading Icon", type: "checkbox" },
    { name: "trailing", label: "Show Trailing Icon", type: "checkbox" },
  ],
  defaults: { size: "md", state: "default", radius: "4", text: "Continue", leading: false, trailing: true },
  render: (v) =>
    matrix(["filled", "outlined", "surface", "borderless", "dashed"], BUTTON_COLORS, (variant, color) => (
      <Button
        variant={variant as Variant}
        color={color as Color}
        size={s(v, "size") as Size}
        border={{ radius: s(v, "radius") as Radius }}
        disabled={v.state === "disabled"}
        loading={v.state === "loading"}
        icon={
          v.trailing
            ? { element: <Icon icon="ArrowRight" />, position: "end" }
            : v.leading
              ? { element: <Icon icon="ArrowLeft" />, position: "start" }
              : undefined
        }
      >
        {s(v, "text") || "Button"}
      </Button>
    )),
  code: (v) =>
    `<Button variant="filled" color="primary"${attr("size", s(v, "size"), "md")}${radiusAttr(s(v, "radius"))}${flag(
      "disabled",
      v.state === "disabled",
    )}${flag("loading", v.state === "loading")}${
      v.trailing
        ? ` icon={{ element: <Icon icon="ArrowRight" />, position: "end" }}`
        : v.leading
          ? ` icon={{ element: <Icon icon="ArrowLeft" />, position: "start" }}`
          : ""
    }>\n  ${s(v, "text") || "Button"}\n</Button>`,
};

function InputPreview({ v }: { v: Values }) {
  const [value, setValue] = useState("");
  return (
    <div className="ds-stack">
      {(["outlined", "filled", "surface-borderless", "dashed"] as const).map((variant) => (
        <Input
          key={variant}
          variant={variant}
          size={s(v, "size") as Size}
          border={{ radius: s(v, "radius") as Radius }}
          placeholder={s(v, "placeholder")}
          disabled={v.disabled === true}
          validation={v.invalid ? { text: "This field is required" } : undefined}
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
      ))}
    </div>
  );
}

const input: PlaygroundDefinition = {
  title: "Input",
  note: "These settings apply to all input examples.",
  fields: [
    { name: "size", label: "Size", type: "select", options: SIZES },
    { name: "radius", label: "Radius", type: "select", options: RADII },
    { name: "placeholder", label: "Placeholder", type: "text" },
    { name: "disabled", label: "Disabled", type: "checkbox" },
    { name: "invalid", label: "Show Validation", type: "checkbox" },
  ],
  defaults: { size: "md", radius: "4", placeholder: "Email address", disabled: false, invalid: false },
  render: (v) => <InputPreview v={v} />,
  code: (v) =>
    `<Input${attr("size", s(v, "size"), "md")}${radiusAttr(s(v, "radius"))} placeholder="${s(v, "placeholder")}"${flag(
      "disabled",
      v.disabled,
    )}${v.invalid ? ` validation={{ text: "This field is required" }}` : ""} value={value} onChange={(e) => setValue(e.target.value)} />`,
};

type Option = { value: string | number | null; text: string };
const FRAMEWORKS: Option[] = [
  { value: "react", text: "React" },
  { value: "vue", text: "Vue" },
  { value: "svelte", text: "Svelte" },
  { value: "angular", text: "Angular" },
];

function SelectPreview({ v }: { v: Values }) {
  const [single, setSingle] = useState<Option | undefined>(undefined);
  const [many, setMany] = useState<Option[]>([]);
  const common = {
    options: FRAMEWORKS,
    placeholder: s(v, "placeholder"),
    size: s(v, "size") as Size,
    border: { radius: s(v, "radius") as Radius },
    disabled: v.disabled === true,
    validation: v.invalid ? { text: "Choose a framework" } : undefined,
  };
  return v.multiple ? (
    <Select {...common} multiple value={many} onChange={setMany} />
  ) : (
    <Select {...common} value={single} onChange={setSingle} />
  );
}

const select: PlaygroundDefinition = {
  title: "Select",
  fields: [
    { name: "size", label: "Size", type: "select", options: SIZES },
    { name: "radius", label: "Radius", type: "select", options: RADII },
    { name: "placeholder", label: "Placeholder", type: "text" },
    { name: "multiple", label: "Multiple", type: "checkbox" },
    { name: "disabled", label: "Disabled", type: "checkbox" },
    { name: "invalid", label: "Show Validation", type: "checkbox" },
  ],
  defaults: { size: "md", radius: "4", placeholder: "Framework", multiple: false, disabled: false, invalid: false },
  render: (v) => (
    <div className="ds-narrow">
      <SelectPreview key={String(v.multiple)} v={v} />
    </div>
  ),
  code: (v) =>
    `<Select\n  options={options}\n  placeholder="${s(v, "placeholder")}"${v.multiple ? "\n  multiple" : ""}${
      s(v, "size") !== "md" ? `\n  size="${s(v, "size")}"` : ""
    }${v.disabled ? "\n  disabled" : ""}${v.invalid ? `\n  validation={{ text: "Choose a framework" }}` : ""}\n  value={value}\n  onChange={setValue}\n/>`,
};

function ToggleRow({ v, kind }: { v: Values; kind: "checkbox" | "radio" | "switch" }) {
  const [checked, setChecked] = useState<Record<string, boolean>>({ primary: true });
  const colors: Color[] = ["primary", "gray", "red", "green"];
  return (
    <div className="ds-row">
      {colors.map((color) => {
        const props = {
          color,
          label: s(v, "label") || undefined,
          disabled: v.disabled === true,
          checked: checked[color] ?? false,
          onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
            setChecked((c) => ({ ...c, [color]: event.target.checked })),
        };
        const variant = s(v, "variant") as "filled" | "surface" | "surface-borderless";
        if (kind === "switch") return <Switch key={color} {...props} variant={variant} />;
        if (kind === "radio") return <Radio key={color} {...props} variant={variant} size={s(v, "size") as Size} />;
        return <Checkbox key={color} {...props} variant={variant} size={s(v, "size") as Size} />;
      })}
    </div>
  );
}

const toggleFields = (withSize: boolean): Field[] => [
  ...(withSize ? [{ name: "size", label: "Size", type: "select", options: ["xs", "sm", "md"] } as Field] : []),
  { name: "variant", label: "Variant", type: "select", options: ["filled", "surface", "surface-borderless"] },
  { name: "label", label: "Label", type: "text" },
  { name: "disabled", label: "Disabled", type: "checkbox" },
];

const toggleCode = (tag: string, v: Values, withSize: boolean) =>
  `<${tag} color="primary" label="${s(v, "label")}"${withSize ? attr("size", s(v, "size"), "sm") : ""}${attr(
    "variant",
    s(v, "variant"),
    "filled",
  )}${flag("disabled", v.disabled)} checked={checked} onChange={(e) => setChecked(e.target.checked)} />`;

const checkbox: PlaygroundDefinition = {
  title: "Checkbox",
  note: "Click a checkbox to toggle it.",
  fields: toggleFields(true),
  defaults: { size: "sm", variant: "filled", label: "Accept terms", disabled: false },
  render: (v) => <ToggleRow v={v} kind="checkbox" />,
  code: (v) => toggleCode("Checkbox", v, true),
};

const radio: PlaygroundDefinition = {
  title: "Radio",
  fields: toggleFields(true),
  defaults: { size: "sm", variant: "filled", label: "Notify me", disabled: false },
  render: (v) => <ToggleRow v={v} kind="radio" />,
  code: (v) => toggleCode("Radio", v, true),
};

const switchDef: PlaygroundDefinition = {
  title: "Switch",
  fields: toggleFields(false),
  defaults: { variant: "filled", label: "Notifications", disabled: false },
  render: (v) => <ToggleRow v={v} kind="switch" />,
  code: (v) => toggleCode("Switch", v, false),
};
// #endregion

// #region Feedback & data display
const alert: PlaygroundDefinition = {
  title: "Alert",
  note: "These settings apply to every alert tone.",
  fields: [
    { name: "variant", label: "Variant", type: "select", options: VARIANTS },
    { name: "radius", label: "Radius", type: "select", options: RADII },
    { name: "message", label: "Message", type: "text" },
    { name: "bar", label: "Show Side Bar", type: "checkbox" },
  ],
  defaults: { variant: "surface", radius: "8", message: "Your changes were saved.", bar: false },
  render: (v) => (
    <div className="ds-stack">
      {(["success", "information", "warning", "danger"] as const).map((status) => (
        <Alert
          key={status}
          status={status}
          variant={s(v, "variant") as Variant}
          border={{ radius: s(v, "radius") as Radius }}
          message={s(v, "message")}
          config={{ bar: v.bar === true }}
        />
      ))}
    </div>
  ),
  code: (v) =>
    `<Alert status="success"${attr("variant", s(v, "variant"), "surface")}${radiusAttr(s(v, "radius"), "8")} message="${s(
      v,
      "message",
    )}"${v.bar ? " config={{ bar: true }}" : ""} />`,
};

const chip: PlaygroundDefinition = {
  title: "Chip",
  fields: [
    { name: "variant", label: "Variant", type: "select", options: VARIANTS },
    { name: "size", label: "Size", type: "select", options: SIZES },
    { name: "radius", label: "Radius", type: "select", options: RADII },
    { name: "text", label: "Text", type: "text" },
  ],
  defaults: { variant: "surface", size: "md", radius: "full", text: "Design" },
  render: (v) => (
    <div className="ds-row">
      {COLORS.map((color) => (
        <Chip
          key={color}
          text={s(v, "text") || color}
          color={color}
          variant={s(v, "variant") as Variant}
          size={s(v, "size") as Size}
          border={{ radius: s(v, "radius") as Radius }}
        />
      ))}
    </div>
  ),
  code: (v) =>
    `<Chip text="${s(v, "text")}" color="blue"${attr("variant", s(v, "variant"))}${attr("size", s(v, "size"), "md")}${radiusAttr(
      s(v, "radius"),
      "",
    )} />`,
};

const badge: PlaygroundDefinition = {
  title: "Badge",
  fields: [
    { name: "count", label: "Count", type: "text" },
    { name: "dot", label: "Dot", type: "checkbox" },
    { name: "showZero", label: "Show Zero", type: "checkbox" },
  ],
  defaults: { count: "5", dot: false, showZero: false },
  render: (v) => (
    <div className="ds-row">
      {(["danger", "primary", "success", "warning"] as Status[]).map((status) => (
        <Badge key={status} status={status} count={Number(s(v, "count")) || 0} dot={v.dot === true} config={{ showZero: v.showZero === true }}>
          <span className="ds-badge-host" />
        </Badge>
      ))}
    </div>
  ),
  code: (v) =>
    `<Badge status="danger"${v.dot ? " dot" : ` count={${Number(s(v, "count")) || 0}}`}${v.showZero ? " config={{ showZero: true }}" : ""}>\n  <Avatar />\n</Badge>`,
};

const progress: PlaygroundDefinition = {
  title: "Progress",
  fields: [
    { name: "type", label: "Type", type: "select", options: ["line", "circle"] },
    { name: "size", label: "Size", type: "select", options: SIZES },
    { name: "value", label: "Value", type: "select", options: ["0", "25", "50", "75", "100"] },
    { name: "visible", label: "Show Value", type: "checkbox" },
  ],
  defaults: { type: "line", size: "md", value: "50", visible: true },
  render: (v) => (
    <div className="ds-stack">
      {(["blue", "green", "orange", "red"] as Color[]).map((color) => (
        <Progress
          key={color}
          color={color}
          type={s(v, "type") === "circle" ? "circle" : undefined}
          size={s(v, "size") as Size}
          value={Number(s(v, "value"))}
          isVisibleValue={v.visible === true}
        />
      ))}
    </div>
  ),
  code: (v) =>
    `<Progress${s(v, "type") === "circle" ? ' type="circle"' : ""} value={${s(v, "value")}}${attr("size", s(v, "size"), "md")}${flag(
      "isVisibleValue",
      v.visible,
    )} />`,
};

const spinner: PlaygroundDefinition = {
  title: "Spinner",
  fields: [
    { name: "size", label: "Size", type: "select", options: SIZES },
    { name: "label", label: "Label", type: "text" },
  ],
  defaults: { size: "md", label: "" },
  render: (v) => (
    <div className="ds-row">
      {(["primary", "success", "warning", "danger"] as Status[]).map((status) => (
        <Spinner key={status} status={status} size={s(v, "size") as Size} label={s(v, "label") || undefined} />
      ))}
    </div>
  ),
  code: (v) => `<Spinner${attr("size", s(v, "size"), "md")}${attr("label", s(v, "label"))} />`,
};

const tabs: PlaygroundDefinition = {
  title: "Tabs",
  fields: [{ name: "variant", label: "Variant", type: "select", options: ["underline", "pill", "segmented", "folder", "minimal"] }],
  defaults: { variant: "underline" },
  render: (v) => (
    <Tabs
      name="ds-playground-tabs"
      variant={s(v, "variant") as "underline" | "pill" | "segmented" | "folder" | "minimal"}
      tabs={[
        { title: "Overview", content: "Project overview and status." },
        { title: "Activity", content: "Recent comments and events." },
        { title: "Settings", content: "Workspace preferences." },
      ]}
    />
  ),
  code: (v) =>
    `<Tabs\n  name="project-tabs"${attr("variant", s(v, "variant"))}\n  tabs={[\n    { title: "Overview", content: "..." },\n    { title: "Activity", content: "..." },\n    { title: "Settings", content: "..." },\n  ]}\n/>`,
};
// #endregion

export const playgrounds: Record<string, PlaygroundDefinition> = {
  "form/button": button,
  "form/input": input,
  "form/select": select,
  "form/checkbox": checkbox,
  "form/radio": radio,
  "form/switch": switchDef,
  "feedback/alert": alert,
  "feedback/progress": progress,
  "feedback/spinner": spinner,
  "data-display/chip": chip,
  "data-display/badge": badge,
  "data-display/tabs": tabs,
};
