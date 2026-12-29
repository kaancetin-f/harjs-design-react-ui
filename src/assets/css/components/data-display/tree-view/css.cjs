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

const { finalizeGeneratedCss, PALETTE_HUES, paletteRole } = require(resolveSharedScript());

// Seçili satır: surface → rolün %12 katmanı ve metin rengi, filled → rolün dolu zemini.
// primary → Brand, gray → Neutral, red → Danger, diğer palet renkleri kendi rol zinciri.
const hue = (name) => ({
  solid: `--color-background-${name}-default`,
  solidHover: `--color-background-${name}-strong`,
  solidPressed: `--color-background-${name}-stronger`,
  onSolid: "--color-text-on-dark",
  text: `--color-text-${name}`,
  a12: `--color-transparent-${name}-12`,
});

const colors = [
  { ...hue("brand"), name: "primary" },
  { ...hue("neutral"), name: "gray", text: "--color-text-primary" },
  { ...hue("danger"), name: "red" },
  ...PALETTE_HUES.map(paletteRole),
  {
    name: "white",
    solid: "--color-background-floating",
    solidHover: "--color-background-subtle",
    solidPressed: "--color-background-surface",
    onSolid: "--color-text-primary",
    text: "--color-text-primary",
    a12: "--color-background-surface",
  },
];
const radiuses = ["0", "2", "4", "6", "8", "12", "16", "20", "40", "full"];
// step: ok ikonunun alanı ve her seviyenin girintisi
const sizes = [
  { name: "xs", height: "var(--size-control-xs)", padY: "var(--space-2)", padX: "var(--space-6)", gap: "var(--space-4)", step: "var(--space-16)", font: "--font-size-12", line: "--line-height-16" },
  { name: "sm", height: "var(--size-control-sm)", padY: "var(--space-4)", padX: "var(--space-6)", gap: "var(--space-6)", step: "var(--space-20)", font: "--font-size-13", line: "--line-height-20" },
  { name: "md", height: "var(--size-control-md)", padY: "var(--space-6)", padX: "var(--space-8)", gap: "var(--space-8)", step: "var(--space-24)", font: "--font-size-14", line: "--line-height-20" },
  { name: "lg", height: "var(--size-control-lg)", padY: "var(--space-8)", padX: "var(--space-12)", gap: "var(--space-8)", step: "var(--space-28)", font: "--font-size-16", line: "--line-height-24" },
];

const colorTemplate = fs.readFileSync("templates/color.template.css", "utf-8");
const radiusTemplate = fs.readFileSync("templates/radius.template.css", "utf-8");
const sizeTemplate = fs.readFileSync("templates/size.template.css", "utf-8");

const colorOutput = `.har-tree-view {${colors
  .map((color) =>
    colorTemplate
      .replace(/__COLOR__/g, color.name)
      .replace(/__ON_SOLID__/g, color.onSolid)
      .replace(/__SOLID_HOVER__/g, color.solidHover)
      .replace(/__SOLID_PRESSED__/g, color.solidPressed)
      .replace(/__SOLID__/g, color.solid)
      .replace(/__TEXT__/g, color.text)
      .replace(/__A12__/g, color.a12),
  )
  .join("\n")}}`;
const radiusOutput = `.har-tree-view {${radiuses
  .map((radius) => radiusTemplate.replace(/__RADIUS__/g, radius))
  .join("\n")}}`;
const sizeOutput = `.har-tree-view {${sizes
  .map((size) =>
    sizeTemplate
      .replace(/__SIZE__/g, size.name)
      .replace(/__HEIGHT__/g, size.height)
      .replace(/__PAD_Y__/g, size.padY)
      .replace(/__PAD_X__/g, size.padX)
      .replace(/__GAP__/g, size.gap)
      .replace(/__STEP__/g, size.step)
      .replace(/__FONT_SIZE__/g, size.font)
      .replace(/__LINE_HEIGHT__/g, size.line),
  )
  .join("\n")}}`;

fs.writeFileSync("color.css", colorOutput);
fs.writeFileSync("radius.css", radiusOutput);
fs.writeFileSync("size.css", sizeOutput);

finalizeGeneratedCss(["color.css", "radius.css", "size.css"]);
