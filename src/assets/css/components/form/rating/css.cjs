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

// Dolu öğe, Progress dolgusu gibi rolün Default tonunu alır. Gri ton dark temada boş öğeye çok yakın olduğu için
// ikon renginin en koyusunu kullanır.
const colors = [
  { name: "primary", fill: "--color-background-brand-default" },
  { name: "gray", fill: "--color-icon-primary" },
  { name: "red", fill: "--color-background-danger-default" },
  ...PALETTE_HUES.map(paletteRole),
  { name: "white", fill: "--color-icon-on-dark" },
];
const sizes = [
  { name: "xs", box: "--size-icon-sm", font: "--font-size-12", line: "--line-height-16" },
  { name: "sm", box: "--size-icon-md", font: "--font-size-14", line: "--line-height-20" },
  { name: "md", box: "--size-icon-lg", font: "--font-size-14", line: "--line-height-20" },
  { name: "lg", box: "--size-icon-xl", font: "--font-size-16", line: "--line-height-24" },
];

const colorTemplate = fs.readFileSync("templates/color.template.css", "utf-8");
const sizeTemplate = fs.readFileSync("templates/size.template.css", "utf-8");

const colorOutput = `.har-rating {${colors
  .map((color) => colorTemplate.replace(/__COLOR__/g, color.name).replace(/__FILL__/g, color.fill))
  .join("\n")}}`;
const sizeOutput = `.har-rating {${sizes
  .map((size) =>
    sizeTemplate
      .replace(/__SIZE__/g, size.name)
      .replace(/__BOX__/g, size.box)
      .replace(/__FONT__/g, size.font)
      .replace(/__LINE__/g, size.line),
  )
  .join("\n")}}`;

fs.writeFileSync("color.css", colorOutput);
fs.writeFileSync("size.css", sizeOutput);

finalizeGeneratedCss(["color.css", "size.css"]);
