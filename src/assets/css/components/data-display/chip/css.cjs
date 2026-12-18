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

const colors = ["blue", "purple", "pink", "red", "orange", "yellow", "green", "teal", "cyan", "gray"];
const radiuses = ["0", "2", "4", "6", "8", "12", "16", "20", "40", "full"];
const sizes = [
  { name: "xs", height: "var(--size-control-xs)", fontSize: "var(--font-size-12)", padding: "var(--space-6)", inset: "var(--stroke-2)" },
  { name: "sm", height: "var(--size-control-sm)", fontSize: "var(--font-size-12)", padding: "var(--space-8)", inset: "var(--stroke-2)" },
  { name: "md", height: "var(--size-control-md)", fontSize: "var(--font-size-14)", padding: "var(--space-8)", inset: "var(--stroke-3)" },
  { name: "lg", height: "var(--size-control-lg)", fontSize: "var(--font-size-14)", padding: "var(--space-10)", inset: "var(--stroke-3)" },
  { name: "xl", height: "var(--size-control-xl)", fontSize: "var(--font-size-16)", padding: "var(--space-12)", inset: "var(--stroke-3)" },
  { name: "2xl", height: "var(--size-control-2xl)", fontSize: "var(--font-size-18)", padding: "var(--space-16)", inset: "var(--stroke-4)" },
];

const colorTemplate = fs.readFileSync("templates/color.template.css", "utf-8");
const radiusTemplate = fs.readFileSync("templates/radius.template.css", "utf-8");
const sizeTemplate = fs.readFileSync("templates/size.template.css", "utf-8");

let colorOutput = `.har-chip {${colors.map((color) => colorTemplate.replace(/__COLOR__/g, color)).join("\n")}}`;
let radiusOutput = `.har-chip {${radiuses.map((radius) => radiusTemplate.replace(/__RADIUS__/g, radius)).join("\n")}}`;
let sizeOutput = `.har-chip {${sizes
  .map((size) =>
    sizeTemplate
      .replace(/__SIZE__/g, `size-${size.name}`)
      .replace(/__SIZE_NUMBER__/g, size.height)
      .replace(/__FONT_SIZE__/g, size.fontSize)
      .replace(/__PAD__/g, size.padding)
      .replace(/__INSET__/g, size.inset),
  )
  .join("\n")}}`;

fs.writeFileSync("color.css", colorOutput);
fs.writeFileSync("radius.css", radiusOutput);
fs.writeFileSync("size.css", sizeOutput);

finalizeGeneratedCss(["color.css", "radius.css", "size.css"]);
