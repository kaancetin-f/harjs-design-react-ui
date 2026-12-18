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

// Figma Card: Canvas/default yüzey, Border/subtle, Radius/12. Renk seçilirse rolün zinciri kullanılır:
// surface Background/{Rol}/Weakest, kenar {Rol}/300, filled Background/{Rol}/Default + Text/on-dark.
const hue = (name) => ({
  name,
  solid: `--color-background-${name}-default`,
  weak: `--color-background-${name}-weakest`,
  soft: `--color-${name}-300`,
  line: `--color-border-${name}`,
});

const neutral = (name) => ({
  ...hue("neutral"),
  name,
  soft: "--color-border-subtle",
  line: "--color-border-default",
});

const colors = [
  { ...hue("brand"), name: "primary", soft: "--color-primary-300" },
  neutral("gray"),
  // Eski gray-<ton> değerleri nötr kart görünümüne düşer.
  ...[50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((step) => neutral(`gray-${step}`)),
  { ...hue("danger"), name: "red", soft: "--color-border-danger-weaker" },
  ...["blue", "purple", "pink", "orange", "yellow", "green", "teal", "cyan"].map(hue),
  {
    name: "white",
    solid: "--color-background-floating",
    weak: "--color-background-canvas",
    soft: "--color-border-subtle",
    line: "--color-border-default",
  },
];
const radiuses = ["0", "2", "4", "6", "8", "12", "16", "20", "40", "full"];

const statusTemplate = fs.readFileSync("templates/status.template.css", "utf-8");
const radiusTemplate = fs.readFileSync("templates/radius.template.css", "utf-8");

const statusOutput = `.har-card {${colors
  .map((color) =>
    statusTemplate
      .replace(/__COLOR__/g, color.name)
      .replace(/__SOLID__/g, color.solid)
      .replace(/__WEAK__/g, color.weak)
      .replace(/__SOFT__/g, color.soft)
      .replace(/__LINE__/g, color.line),
  )
  .join("\n")}}`;
const radiusOutput = `.har-card {${radiuses.map((radius) => radiusTemplate.replace(/__RADIUS__/g, radius)).join("\n")}}`;

fs.writeFileSync("status.css", statusOutput);
fs.writeFileSync("radius.css", radiusOutput);

finalizeGeneratedCss(["status.css", "radius.css"]);
