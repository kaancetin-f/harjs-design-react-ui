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
  { name: "xs", height: "var(--size-control-xs)", padding: "var(--space-8)", fontSize: "var(--font-size-12)" },
  { name: "sm", height: "var(--size-control-sm)", padding: "var(--space-12)", fontSize: "var(--font-size-12)" },
  { name: "md", height: "var(--size-control-md)", padding: "var(--space-16)", fontSize: "var(--font-size-14)" },
  { name: "lg", height: "var(--size-control-lg)", padding: "var(--space-20)", fontSize: "var(--font-size-14)" },
  { name: "xl", height: "var(--size-control-xl)", padding: "var(--space-24)", fontSize: "var(--font-size-16)" },
  { name: "2xl", height: "var(--size-control-2xl)", padding: "var(--space-28)", fontSize: "var(--font-size-18)" },
];

const colorTemplate = fs.readFileSync("templates/color.template.css", "utf-8");
const colorWhiteTemplate = fs.readFileSync("templates/color.white.template.css", "utf-8");
const radiusTemplate = fs.readFileSync("templates/radius.template.css", "utf-8");
const sizeTemplate = fs.readFileSync("templates/size.template.css", "utf-8");

const renderColor = (color) => (color === "white" ? colorWhiteTemplate : colorTemplate.replace(/__COLOR__/g, color));

let colorOutput = `.har-button {${colors.map(renderColor).join("\n")}}`;
let radiusOutput = `.har-button {${radiuses.map((radius) => radiusTemplate.replace(/__RADIUS__/g, radius)).join("\n")}}`;
let sizeOutput = `.har-button {${sizes
  .map((size) =>
    sizeTemplate
      .replace(/__SIZE__/g, `size-${size.name}`)
      .replace(/__SIZE_NUMBER__/g, size.height)
      .replace(/__PADDING__/g, size.padding)
      .replace(/__FONT_SIZE__/g, size.fontSize),
  )
  .join("\n")}}`;

fs.writeFileSync("color.css", colorOutput);
fs.writeFileSync("radius.css", radiusOutput);
fs.writeFileSync("size.css", sizeOutput);

finalizeGeneratedCss(["color.css", "radius.css", "size.css"]);
