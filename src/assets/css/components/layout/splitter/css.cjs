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

// Üzerine gelinen, odaklanan ya da sürüklenen tutamağın çizgisi rolün çerçeve rengini alır.
const colors = [
  { name: "primary", line: "--color-border-brand" },
  { name: "gray", line: "--color-border-strong" },
  { name: "red", line: "--color-border-danger" },
  ...PALETTE_HUES.map(paletteRole),
  { name: "white", line: "--color-border-default" },
];
const radiuses = ["0", "2", "4", "6", "8", "12", "16", "20", "40", "full"];

const colorTemplate = fs.readFileSync("templates/color.template.css", "utf-8");
const radiusTemplate = fs.readFileSync("templates/radius.template.css", "utf-8");

const colorOutput = `.har-splitter {${colors
  .map((color) => colorTemplate.replace(/__COLOR__/g, color.name).replace(/__LINE__/g, color.line))
  .join("\n")}}`;
const radiusOutput = `.har-splitter {${radiuses
  .map((radius) => radiusTemplate.replace(/__RADIUS__/g, radius))
  .join("\n")}}`;

fs.writeFileSync("color.css", colorOutput);
fs.writeFileSync("radius.css", radiusOutput);

finalizeGeneratedCss(["color.css", "radius.css"]);
