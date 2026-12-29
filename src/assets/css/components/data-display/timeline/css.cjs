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

// primary → Brand, gray → Neutral, red → Danger, diğer palet renkleri kendi rol zinciri.
const hue = (name) => ({
  solid: `--color-background-${name}-default`,
  onSolid: "--color-text-on-dark",
  weak: `--color-background-${name}-weakest`,
  line: `--color-border-${name}`,
  text: `--color-text-${name}`,
});

const colors = [
  { ...hue("brand"), name: "primary", soft: "--primary-300|--primary-700" },
  {
    ...hue("neutral"),
    name: "gray",
    weak: "--color-background-neutral-weaker",
    soft: "--color-border-default",
    line: "--color-border-strong",
    text: "--color-text-secondary",
  },
  { ...hue("danger"), name: "red", soft: "--color-border-danger-weaker" },
  ...PALETTE_HUES.map(paletteRole),
  {
    name: "white",
    solid: "--color-background-floating",
    solidLine: "--color-border-default",
    onSolid: "--color-text-primary",
    weak: "--color-background-default",
    soft: "--color-border-subtle",
    line: "--color-border-default",
    text: "--color-text-primary",
  },
];
const radiuses = ["0", "2", "4", "6", "8", "12", "16", "20", "40", "full"];
// indicator ölçüleri md ve üstünde Avatar'ın sm / md / lg ölçüleriyle aynıdır
const sizes = [
  { name: "sm", indicator: "20", dot: "8", icon: "12", gap: "16", font: ["13", "20"], description: ["12", "16"], mark: ["10", "14"] },
  { name: "md", indicator: "24", dot: "10", icon: "12", gap: "24", font: ["14", "20"], description: ["13", "20"], mark: ["12", "16"] },
  { name: "lg", indicator: "32", dot: "12", icon: "16", gap: "28", font: ["16", "24"], description: ["14", "20"], mark: ["14", "20"] },
  { name: "xl", indicator: "40", dot: "16", icon: "20", gap: "32", font: ["18", "28"], description: ["16", "24"], mark: ["16", "24"] },
];

const colorTemplate = fs.readFileSync("templates/color.template.css", "utf-8");
const radiusTemplate = fs.readFileSync("templates/radius.template.css", "utf-8");
const sizeTemplate = fs.readFileSync("templates/size.template.css", "utf-8");

const colorOutput = `.har-timeline {${colors
  .map((color) =>
    colorTemplate
      .replace(/__COLOR__/g, color.name)
      .replace(/__SOLID_LINE__/g, color.solidLine ?? color.solid)
      .replace(/__ON_SOLID__/g, color.onSolid)
      .replace(/__SOLID__/g, color.solid)
      .replace(/__WEAK__/g, color.weak)
      .replace(/__SOFT__/g, color.soft)
      .replace(/__LINE__/g, color.line)
      .replace(/__TEXT__/g, color.text),
  )
  .join("\n")}}`;
const radiusOutput = `.har-timeline {${radiuses
  .map((radius) => radiusTemplate.replace(/__RADIUS__/g, radius))
  .join("\n")}}`;
const sizeOutput = `.har-timeline {${sizes
  .map((size) =>
    sizeTemplate
      .replace(/__SIZE__/g, size.name)
      .replace(/__INDICATOR_FONT__/g, `--font-size-${size.mark[0]}`)
      .replace(/__INDICATOR_LINE__/g, `--line-height-${size.mark[1]}`)
      .replace(/__INDICATOR__/g, `var(--space-${size.indicator})`)
      .replace(/__DOT__/g, `var(--space-${size.dot})`)
      .replace(/__ICON__/g, `var(--space-${size.icon})`)
      .replace(/__GAP__/g, `var(--space-${size.gap})`)
      .replace(/__DESCRIPTION_FONT__/g, `--font-size-${size.description[0]}`)
      .replace(/__DESCRIPTION_LINE__/g, `--line-height-${size.description[1]}`)
      .replace(/__FONT_SIZE__/g, `--font-size-${size.font[0]}`)
      .replace(/__LINE_HEIGHT__/g, `--line-height-${size.font[1]}`),
  )
  .join("\n")}}`;

fs.writeFileSync("color.css", colorOutput);
fs.writeFileSync("radius.css", radiusOutput);
fs.writeFileSync("size.css", sizeOutput);

finalizeGeneratedCss(["color.css", "radius.css", "size.css"]);
