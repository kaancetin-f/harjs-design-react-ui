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

// Figma'daki rol zinciri: Brand (primary), Neutral (gray), Danger (red); diğer renkler aynı tarifi kendi rol token'larıyla izler.
const role = (hue) => ({
  solid: `--color-background-${hue}-default`,
  solidHover: `--color-background-${hue}-strong`,
  solidPressed: `--color-background-${hue}-stronger`,
  onSolid: "--color-text-on-dark",
  tone: `--color-text-${hue}`,
  border: `--color-border-${hue}`,
  a0: `--color-transparent-${hue}-0`,
  a8: `--color-transparent-${hue}-8`,
  a12: `--color-transparent-${hue}-12`,
  subtle: `--color-background-${hue}-weakest`,
  subtleText: `--color-text-${hue}`,
});
const colors = {
  primary: role("brand"),
  gray: {
    ...role("neutral"),
    tone: "--color-text-primary",
    border: "--color-border-subtle",
    subtle: "--color-background-neutral-weaker",
    subtleText: "--color-text-secondary",
  },
  red: role("danger"),
  ...Object.fromEntries(
    PALETTE_HUES.map((hue) => [hue, paletteRole(hue)]),
  ),
  // Açık yüzey üstündeki beyaz buton: canvas zemin, nötr etkileşim katmanları.
  white: {
    ...role("neutral"),
    solid: "--color-background-default",
    solidHover: "--color-background-neutral-weakest",
    solidPressed: "--color-background-neutral-weaker",
    onSolid: "--color-text-primary",
    tone: "--color-text-primary",
    border: "--color-border-default",
    subtle: "--color-background-default",
    subtleText: "--color-text-primary",
  },
};
const radiuses = ["0", "2", "4", "6", "8", "12", "16", "20", "40", "full"];
// Figma: sm 28 / md 36 / lg 44. xs, xl, 2xl aynı orantıyla devam eder.
const sizes = [
  { name: "xs", height: "--size-control-xs", py: "--space-4", px: "--space-8", gap: "--space-4", font: "--font-size-12", line: "--line-height-16", icon: "--size-icon-xs" },
  { name: "sm", height: "--size-control-sm", py: "--space-6", px: "--space-12", gap: "--space-6", font: "--font-size-12", line: "--line-height-16", icon: "--size-icon-sm" },
  { name: "md", height: "--size-control-md", py: "--space-8", px: "--space-16", gap: "--space-8", font: "--font-size-14", line: "--line-height-20", icon: "--size-icon-md" },
  { name: "lg", height: "--size-control-lg", py: "--space-10", px: "--space-20", gap: "--space-10", font: "--font-size-16", line: "--line-height-22", icon: "--size-icon-lg" },
  { name: "xl", height: "--size-control-xl", py: "--space-12", px: "--space-24", gap: "--space-12", font: "--font-size-16", line: "--line-height-24", icon: "--size-icon-lg" },
  { name: "2xl", height: "--size-control-2xl", py: "--space-16", px: "--space-28", gap: "--space-12", font: "--font-size-18", line: "--line-height-26", icon: "--size-icon-xl" },
];

const colorTemplate = fs.readFileSync("templates/color.template.css", "utf-8");
const radiusTemplate = fs.readFileSync("templates/radius.template.css", "utf-8");
const sizeTemplate = fs.readFileSync("templates/size.template.css", "utf-8");

const renderColor = ([name, t]) =>
  colorTemplate
    .replace(/__COLOR__/g, name)
    .replace(/__SOLID_HOVER__/g, t.solidHover)
    .replace(/__SOLID_PRESSED__/g, t.solidPressed)
    .replace(/__SOLID__/g, t.solid)
    .replace(/__ON_SOLID__/g, t.onSolid)
    .replace(/__TONE__/g, t.tone)
    .replace(/__BORDER__/g, t.border)
    .replace(/__A0__/g, t.a0)
    .replace(/__A8__/g, t.a8)
    .replace(/__A12__/g, t.a12)
    .replace(/__SUBTLE_TEXT__/g, t.subtleText)
    .replace(/__SUBTLE__/g, t.subtle);

let colorOutput = `.har-button {${Object.entries(colors).map(renderColor).join("\n")}}`;
let radiusOutput = `.har-button {${radiuses.map((radius) => radiusTemplate.replace(/__RADIUS__/g, radius)).join("\n")}}`;
let sizeOutput = `.har-button {${sizes
  .map((size) =>
    sizeTemplate
      .replace(/__SIZE__/g, `size-${size.name}`)
      .replace(/__HEIGHT__/g, size.height)
      .replace(/__PY__/g, size.py)
      .replace(/__PX__/g, size.px)
      .replace(/__GAP__/g, size.gap)
      .replace(/__FONT__/g, size.font)
      .replace(/__LINE__/g, size.line)
      .replace(/__ICON__/g, size.icon),
  )
  .join("\n")}}`;

fs.writeFileSync("color.css", colorOutput);
fs.writeFileSync("radius.css", radiusOutput);
fs.writeFileSync("size.css", sizeOutput);

finalizeGeneratedCss(["color.css", "radius.css", "size.css"]);
