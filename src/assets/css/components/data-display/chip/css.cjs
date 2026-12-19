const fs = require("fs");
const path = require("path");

const resolveSharedScript = () => {
  let current = __dirname;

  while (true) {
    const candidate = path.join(current, "src", "scripts", "css-cjs-shared.cjs");
    if (fs.existsSync(candidate)) return candidate;

    const parent = path.dirname(current);
    if (parent === current) break;
    current = parent;
  }

  throw new Error("css-cjs-shared.cjs bulunamadı");
};

const { finalizeGeneratedCss } = require(resolveSharedScript());

// Figma Input Value Chip: Outlined, Border/{Rol}, Background/{Rol}/Weakest, Text/{Rol}, Icon/{Rol}; kaldır düğmesi hover %8.
// primary → Brand, gray → Neutral, red → Danger, diğer palet renkleri kendi rol zinciri.
const hue = (name) => ({
  name,
  solid: `--color-background-${name}-default`,
  onSolid: "--color-text-on-dark",
  weak: `--color-background-${name}-weakest`,
  soft: `--color-${name}-300`,
  line: `--color-border-${name}`,
  text: `--color-text-${name}`,
  icon: `--color-icon-${name}`,
  a8: `--color-transparent-${name}-8`,
});

const colors = [
  { ...hue("brand"), name: "primary", soft: "--color-primary-300" },
  {
    ...hue("neutral"),
    name: "gray",
    soft: "--color-border-neutral-weaker",
    line: "--color-border-default",
    text: "--color-text-secondary",
    icon: "--color-icon-secondary",
  },
  { ...hue("danger"), name: "red", soft: "--color-border-danger-weaker" },
  ...["blue", "purple", "pink", "orange", "yellow", "green", "teal", "cyan"].map(hue),
  {
    name: "white",
    solid: "--color-background-floating",
    onSolid: "--color-text-primary",
    weak: "--color-background-canvas",
    soft: "--color-border-subtle",
    line: "--color-border-default",
    text: "--color-text-primary",
    icon: "--color-icon-primary",
    a8: "--color-transparent-neutral-8",
  },
];
const radiuses = ["0", "2", "4", "6", "8", "12", "16", "20", "40", "full"];
// sm ve md Figma ölçüleri (24 / 32); diğerleri aynı oranla genişletildi.
const sizes = [
  { name: "xs", height: "var(--space-20)", padY: "var(--space-2)", padX: "var(--space-6)", gap: "var(--space-4)", font: "--font-size-12", line: "--line-height-16", button: "var(--space-16)", icon: "var(--size-icon-xs)", inset: "var(--stroke-2)" },
  { name: "sm", height: "var(--space-24)", padY: "var(--space-4)", padX: "var(--space-8)", gap: "var(--space-4)", font: "--font-size-12", line: "--line-height-16", button: "var(--space-16)", icon: "var(--size-icon-xs)", inset: "var(--stroke-2)" },
  { name: "md", height: "var(--space-32)", padY: "var(--space-6)", padX: "var(--space-12)", gap: "var(--space-6)", font: "--font-size-14", line: "--line-height-20", button: "var(--space-20)", icon: "var(--size-icon-sm)", inset: "var(--stroke-3)" },
  { name: "lg", height: "var(--space-40)", padY: "var(--space-8)", padX: "var(--space-16)", gap: "var(--space-8)", font: "--font-size-16", line: "--line-height-24", button: "var(--space-24)", icon: "var(--size-icon-md)", inset: "var(--stroke-3)" },
  { name: "xl", height: "var(--space-48)", padY: "var(--space-12)", padX: "var(--space-20)", gap: "var(--space-8)", font: "--font-size-16", line: "--line-height-24", button: "var(--space-24)", icon: "var(--size-icon-md)", inset: "var(--stroke-4)" },
  { name: "2xl", height: "var(--space-56)", padY: "var(--space-16)", padX: "var(--space-24)", gap: "var(--space-8)", font: "--font-size-18", line: "--line-height-24", button: "var(--space-24)", icon: "var(--size-icon-md)", inset: "var(--stroke-4)" },
];

const colorTemplate = fs.readFileSync("templates/color.template.css", "utf-8");
const radiusTemplate = fs.readFileSync("templates/radius.template.css", "utf-8");
const sizeTemplate = fs.readFileSync("templates/size.template.css", "utf-8");

let colorOutput = `.har-chip {${colors
  .map((color) =>
    colorTemplate
      .replace(/__COLOR__/g, color.name)
      .replace(/__ON_SOLID__/g, color.onSolid)
      .replace(/__SOLID__/g, color.solid)
      .replace(/__WEAK__/g, color.weak)
      .replace(/__SOFT__/g, color.soft)
      .replace(/__LINE__/g, color.line)
      .replace(/__TEXT__/g, color.text)
      .replace(/__ICON__/g, color.icon)
      .replace(/__A8__/g, color.a8),
  )
  .join("\n")}}`;
let radiusOutput = `.har-chip {${radiuses.map((radius) => radiusTemplate.replace(/__RADIUS__/g, radius)).join("\n")}}`;
let sizeOutput = `.har-chip {${sizes
  .map((size) =>
    sizeTemplate
      .replace(/__SIZE__/g, `size-${size.name}`)
      .replace(/__HEIGHT__/g, size.height)
      .replace(/__PAD_Y__/g, size.padY)
      .replace(/__PAD_X__/g, size.padX)
      .replace(/__GAP__/g, size.gap)
      .replace(/__FONT_SIZE__/g, size.font)
      .replace(/__LINE_HEIGHT__/g, size.line)
      .replace(/__BUTTON__/g, size.button)
      .replace(/__ICON__/g, size.icon)
      .replace(/__INSET__/g, size.inset),
  )
  .join("\n")}}`;

fs.writeFileSync("color.css", colorOutput);
fs.writeFileSync("radius.css", radiusOutput);
fs.writeFileSync("size.css", sizeOutput);

finalizeGeneratedCss(["color.css", "radius.css", "size.css"]);
