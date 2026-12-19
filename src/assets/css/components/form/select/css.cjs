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

// Figma Select: alan Floating/Standard Input ile aynı rolleri kullanır; color prop'u yalnızca odak çerçevesini belirler.
const colors = {
  primary: "--color-border-focus",
  gray: "--color-border-focus",
  white: "--color-border-focus",
  red: "--color-border-danger",
  ...Object.fromEntries(
    ["blue", "purple", "pink", "orange", "yellow", "green", "teal", "cyan"].map((hue) => [hue, `--color-border-${hue}`]),
  ),
};
const radiuses = ["0", "2", "4", "6", "8", "12", "16", "20", "40", "full"];
// Figma Select: Sm 40px (padding 12), Md 52px (padding 16).
const sizes = [
  { name: "xs", height: "--space-32", px: "--space-8", font: "--font-size-12", line: "--line-height-16", chipHeight: "--space-20", chipPadding: "--space-6", chipFont: "--font-size-12", chipDelete: "--size-icon-xs", chipSvg: "--space-8" },
  { name: "sm", height: "--space-40", px: "--space-12", font: "--font-size-14", line: "--line-height-20", chipHeight: "--space-24", chipPadding: "--space-8", chipFont: "--font-size-12", chipDelete: "--size-icon-sm", chipSvg: "--space-10" },
  { name: "md", height: "--space-52", px: "--space-16", font: "--font-size-14", line: "--line-height-20", chipHeight: "--space-28", chipPadding: "--space-8", chipFont: "--font-size-14", chipDelete: "--size-icon-sm", chipSvg: "--space-10" },
  { name: "lg", height: "--space-60", px: "--space-16", font: "--font-size-16", line: "--line-height-24", chipHeight: "--space-32", chipPadding: "--space-8", chipFont: "--font-size-14", chipDelete: "--size-icon-md", chipSvg: "--space-12" },
  { name: "xl", height: "--space-68", px: "--space-20", font: "--font-size-16", line: "--line-height-24", chipHeight: "--space-36", chipPadding: "--space-10", chipFont: "--font-size-16", chipDelete: "--size-icon-md", chipSvg: "--space-12" },
  { name: "2xl", height: "--space-72", px: "--space-20", font: "--font-size-18", line: "--line-height-26", chipHeight: "--space-40", chipPadding: "--space-10", chipFont: "--font-size-16", chipDelete: "--size-icon-md", chipSvg: "--space-12" },
];

const read = (file) => fs.readFileSync(`templates/${file}`, "utf-8");
const wrap = (body) => `.har-select { > .wrapper { > .selections {${body}}}}`;
let colorOutput = wrap(
  Object.entries(colors)
    .map(([name, focus]) => read("color.template.css").replace(/__COLOR__/g, name).replace(/__FOCUS__/g, focus))
    .join("\n"),
);
let radiusOutput = wrap(radiuses.map((radius) => read("radius.template.css").replace(/__RADIUS__/g, radius)).join("\n"));
let sizeOutput = wrap(
  sizes
    .map((size) =>
      Object.entries({
        __SIZE__: `size-${size.name}`,
        __HEIGHT__: size.height,
        __PX__: size.px,
        __FONT__: size.font,
        __LINE__: size.line,
        __CHIP_HEIGHT__: size.chipHeight,
        __CHIP_PADDING__: size.chipPadding,
        __CHIP_FONT__: size.chipFont,
        __CHIP_DELETE__: size.chipDelete,
        __CHIP_SVG__: size.chipSvg,
      }).reduce((t, [k, v]) => t.replaceAll(k, v), read("size.template.css")),
    )
    .join("\n"),
);

fs.writeFileSync("color.css", colorOutput);
fs.writeFileSync("radius.css", radiusOutput);
fs.writeFileSync("size.css", sizeOutput);

finalizeGeneratedCss(["color.css", "radius.css", "size.css"]);
