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
  { name: "xs", height: "var(--size-control-xs)", fontSize: "var(--font-size-12)" },
  { name: "sm", height: "var(--size-control-sm)", fontSize: "var(--font-size-12)" },
  { name: "md", height: "var(--size-control-md)", fontSize: "var(--font-size-14)" },
  { name: "lg", height: "var(--size-control-lg)", fontSize: "var(--font-size-14)" },
  { name: "xl", height: "var(--size-control-xl)", fontSize: "var(--font-size-16)" },
  { name: "2xl", height: "var(--size-control-2xl)", fontSize: "var(--font-size-18)" },
];

const colorTemplate = fs.readFileSync("templates/color.template.css", "utf-8");
const colorWhiteTemplate = fs.readFileSync("templates/color.white.template.css", "utf-8");
const colorAddonTemplate = fs.readFileSync("templates/color.addon.template.css", "utf-8");
const colorAddonWhiteTemplate = fs.readFileSync("templates/color.addon.white.template.css", "utf-8");
const radiusTemplate = fs.readFileSync("templates/radius.template.css", "utf-8");
const sizeTemplate = fs.readFileSync("templates/size.template.css", "utf-8");

const renderColor = (color) => (color === "white" ? colorWhiteTemplate : colorTemplate.replace(/__COLOR__/g, color));
const renderAddonColor = (color) =>
  color === "white" ? colorAddonWhiteTemplate : colorAddonTemplate.replace(/__COLOR__/g, color);

let colorOutput = `.har-input-wrapper {${colors.map(renderColor).join("\n")}}`;
let colorAddonOutput = `.har-input-wrapper {${colors.map(renderAddonColor).join("\n")}}`;
let radiusOutput = `.har-input-wrapper {${radiuses.map((radius) => radiusTemplate.replace(/__RADIUS__/g, radius)).join("\n")}}`;
let sizeOutput = `.har-input-wrapper {${sizes
  .map((size) =>
    sizeTemplate
      .replace(/__SIZE__/g, `size-${size.name}`)
      .replace(/__SIZE_NUMBER__/g, size.height)
      .replace(/__FONT_SIZE__/g, size.fontSize),
  )
  .join("\n")}}`;

fs.writeFileSync("color.css", colorOutput);
fs.writeFileSync("color.addon.css", colorAddonOutput);
fs.writeFileSync("radius.css", radiusOutput);
fs.writeFileSync("size.css", sizeOutput);

finalizeGeneratedCss(["color.css", "color.addon.css", "radius.css", "size.css"]);
