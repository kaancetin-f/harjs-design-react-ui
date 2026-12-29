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

// Dolu ray rolün dolu zemini, tutamağın kenarı rolün çerçeve rengi, hover halkası %12 katmanıdır.
// primary → Brand, gray → Neutral, red → Danger, diğer palet renkleri kendi rol zinciri.
const role = (hue) => ({
  solid: `--color-background-${hue}-default`,
  solidHover: `--color-background-${hue}-strong`,
  solidPressed: `--color-background-${hue}-stronger`,
  onSolid: "--color-text-on-dark",
  line: `--color-background-${hue}-default`,
  icon: `--color-background-${hue}-default`,
  a12: `--color-transparent-${hue}-12`,
});
const colors = {
  primary: role("brand"),
  gray: role("neutral"),
  red: role("danger"),
  ...Object.fromEntries(
    PALETTE_HUES.map((hue) => {
      const palette = paletteRole(hue);
      // Tutamağın içi iki temada da beyaz olduğu için kenarı ve ikonu dolu tonu kullanır
      return [hue, { ...palette, line: palette.solid, icon: palette.solid }];
    }),
  ),
  white: {
    ...role("neutral"),
    solid: "--color-background-control-indicator",
    solidHover: "--color-background-control-indicator",
    solidPressed: "--color-background-control-indicator",
    onSolid: "--gray-900",
    line: "--color-border-default",
    icon: "--gray-900",
  },
};
const radiuses = ["0", "2", "4", "6", "8", "12", "16", "20", "40", "full"];
const sizes = [
  { name: "sm", thumb: "--space-16", track: "--space-6", font: "--font-size-13", line: "--line-height-20", markFont: "--font-size-12", markLine: "--line-height-16" },
  { name: "md", thumb: "--space-20", track: "--space-8", font: "--font-size-14", line: "--line-height-20", markFont: "--font-size-12", markLine: "--line-height-16" },
  { name: "lg", thumb: "--space-24", track: "--space-10", font: "--font-size-16", line: "--line-height-24", markFont: "--font-size-14", markLine: "--line-height-20" },
];

const colorTemplate = fs.readFileSync("templates/color.template.css", "utf-8");
const radiusTemplate = fs.readFileSync("templates/radius.template.css", "utf-8");
const sizeTemplate = fs.readFileSync("templates/size.template.css", "utf-8");

const colorOutput = `.har-slider {${Object.entries(colors)
  .map(([name, color]) =>
    colorTemplate
      .replace(/__COLOR__/g, name)
      .replace(/__ON_SOLID__/g, color.onSolid)
      .replace(/__SOLID_HOVER__/g, color.solidHover)
      .replace(/__SOLID_PRESSED__/g, color.solidPressed)
      .replace(/__SOLID__/g, color.solid)
      .replace(/__LINE__/g, color.line)
      .replace(/__ICON__/g, color.icon)
      .replace(/__A12__/g, color.a12),
  )
  .join("\n")}}`;
const radiusOutput = `.har-slider {${radiuses
  .map((radius) => radiusTemplate.replace(/__RADIUS__/g, radius))
  .join("\n")}}`;
const sizeOutput = `.har-slider {${sizes
  .map((size) =>
    sizeTemplate
      .replace(/__SIZE__/g, size.name)
      .replace(/__MARK_FONT_SIZE__/g, size.markFont)
      .replace(/__MARK_LINE_HEIGHT__/g, size.markLine)
      .replace(/__THUMB__/g, size.thumb)
      .replace(/__TRACK__/g, size.track)
      .replace(/__FONT_SIZE__/g, size.font)
      .replace(/__LINE_HEIGHT__/g, size.line),
  )
  .join("\n")}}`;

fs.writeFileSync("color.css", colorOutput);
fs.writeFileSync("radius.css", radiusOutput);
fs.writeFileSync("size.css", sizeOutput);

finalizeGeneratedCss(["color.css", "radius.css", "size.css"]);
