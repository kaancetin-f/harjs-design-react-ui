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

// Figma Date field: renk yalnızca focus çerçevesini belirler (Input ile aynı sözleşme).
const colors = [
  { name: "primary", focus: "--color-border-focus" },
  { name: "gray", focus: "--color-border-focus" },
  { name: "white", focus: "--color-border-focus" },
  { name: "red", focus: "--color-border-danger" },
  ...["blue", "purple", "pink", "orange", "yellow", "green", "teal", "cyan"].map((name) => ({
    name,
    focus: `--color-border-${name}`,
  })),
];
const radiuses = ["0", "2", "4", "6", "8", "12", "16", "20", "40", "full"];
// Input ölçeğiyle aynı yükseklik ve yatay boşluk
const sizes = [
  { name: "xs", height: "--space-32", px: "--space-8", font: "--font-size-12", line: "--line-height-16" },
  { name: "sm", height: "--space-40", px: "--space-12", font: "--font-size-14", line: "--line-height-20" },
  { name: "md", height: "--space-52", px: "--space-16", font: "--font-size-14", line: "--line-height-20" },
  { name: "lg", height: "--space-60", px: "--space-16", font: "--font-size-16", line: "--line-height-24" },
  { name: "xl", height: "--space-68", px: "--space-20", font: "--font-size-16", line: "--line-height-24" },
  { name: "2xl", height: "--space-72", px: "--space-20", font: "--font-size-18", line: "--line-height-26" },
];

const colorTemplate = fs.readFileSync("templates/color.template.css", "utf-8");
const radiusTemplate = fs.readFileSync("templates/radius.template.css", "utf-8");
const sizeTemplate = fs.readFileSync("templates/size.template.css", "utf-8");

const wrap = (body) => `.har-date-picker { > .container { > .inputs-field {${body}}}}`;

let colorOutput = wrap(
  colors.map((color) => colorTemplate.replace(/__COLOR__/g, color.name).replace(/__FOCUS__/g, color.focus)).join("\n"),
);
let radiusOutput = wrap(radiuses.map((radius) => radiusTemplate.replace(/__RADIUS__/g, radius)).join("\n"));
let sizeOutput = wrap(
  sizes
    .map((size) =>
      sizeTemplate
        .replace(/__SIZE__/g, `size-${size.name}`)
        .replace(/__HEIGHT__/g, size.height)
        .replace(/__PX__/g, size.px)
        .replace(/__FONT__/g, size.font)
        .replace(/__LINE__/g, size.line),
    )
    .join("\n"),
);

fs.writeFileSync("color.css", colorOutput);
fs.writeFileSync("radius.css", radiusOutput);
fs.writeFileSync("size.css", sizeOutput);

finalizeGeneratedCss(["color.css", "radius.css", "size.css"]);
