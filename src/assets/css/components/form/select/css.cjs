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

const colors = ["blue", "purple", "pink", "red", "orange", "yellow", "green", "teal", "cyan", "gray", "white"];
const radiuses = ["0", "2", "4", "6", "8", "12", "16", "20", "40", "full"];
const sizes = [
  {
    name: "xs",
    height: "var(--size-control-xs)",
    fontSize: "var(--font-size-12)",
    chipHeight: "var(--space-16)",
    chipPadding: "var(--space-6)",
    chipFontSize: "var(--font-size-10)",
    chipDeleteSize: "var(--size-icon-xs)",
    chipSvgSize: "var(--space-8)",
  },
  {
    name: "sm",
    height: "var(--size-control-sm)",
    fontSize: "var(--font-size-12)",
    chipHeight: "var(--space-20)",
    chipPadding: "var(--space-6)",
    chipFontSize: "var(--font-size-12)",
    chipDeleteSize: "var(--size-icon-xs)",
    chipSvgSize: "var(--space-8)",
  },
  {
    name: "md",
    height: "var(--size-control-md)",
    fontSize: "var(--font-size-14)",
    chipHeight: "var(--space-24)",
    chipPadding: "var(--space-8)",
    chipFontSize: "var(--font-size-12)",
    chipDeleteSize: "var(--size-icon-sm)",
    chipSvgSize: "var(--space-10)",
  },
  {
    name: "lg",
    height: "var(--size-control-lg)",
    fontSize: "var(--font-size-14)",
    chipHeight: "var(--space-28)",
    chipPadding: "var(--space-8)",
    chipFontSize: "var(--font-size-13)",
    chipDeleteSize: "var(--size-icon-sm)",
    chipSvgSize: "var(--space-10)",
  },
  {
    name: "xl",
    height: "var(--size-control-xl)",
    fontSize: "var(--font-size-16)",
    chipHeight: "var(--space-32)",
    chipPadding: "var(--space-8)",
    chipFontSize: "var(--font-size-14)",
    chipDeleteSize: "var(--size-icon-md)",
    chipSvgSize: "var(--space-12)",
  },
  {
    name: "2xl",
    height: "var(--size-control-2xl)",
    fontSize: "var(--font-size-18)",
    chipHeight: "var(--space-36)",
    chipPadding: "var(--space-10)",
    chipFontSize: "var(--font-size-16)",
    chipDeleteSize: "var(--size-icon-md)",
    chipSvgSize: "var(--space-12)",
  },
];

const colorTemplate = fs.readFileSync("templates/color.template.css", "utf-8");
const colorWhiteTemplate = fs.readFileSync("templates/color.white.template.css", "utf-8");
const radiusTemplate = fs.readFileSync("templates/radius.template.css", "utf-8");
const sizeTemplate = fs.readFileSync("templates/size.template.css", "utf-8");

const renderColor = (color) => (color === "white" ? colorWhiteTemplate : colorTemplate.replace(/__COLOR__/g, color));

let colorOutput = `.har-select { > .wrapper { > .selections {${colors.map(renderColor).join("\n")}}}}`;
let radiusOutput = `.har-select { > .wrapper { > .selections {${radiuses.map((radius) => radiusTemplate.replace(/__RADIUS__/g, radius)).join("\n")}}}}`;
let sizeOutput = `.har-select { > .wrapper { > .selections {${sizes
  .map((size) =>
    sizeTemplate
      .replace(/__SIZE__/g, `size-${size.name}`)
      .replace(/__SIZE_NUMBER__/g, size.height)
      .replace(/__FONT_SIZE__/g, size.fontSize)
      .replace(/__CHIP_HEIGHT__/g, size.chipHeight)
      .replace(/__CHIP_PADDING__/g, size.chipPadding)
      .replace(/__CHIP_FONT_SIZE__/g, size.chipFontSize)
      .replace(/__CHIP_DELETE_SIZE__/g, size.chipDeleteSize)
      .replace(/__CHIP_SVG_SIZE__/g, size.chipSvgSize),
  )
  .join("\n")}}}}`;

fs.writeFileSync("color.css", colorOutput);
fs.writeFileSync("radius.css", radiusOutput);
fs.writeFileSync("size.css", sizeOutput);

finalizeGeneratedCss(["color.css", "radius.css", "size.css"]);
