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

// Figma Input: renk ekseni yok; color prop'u yalnızca odak çerçevesini ve halkasını belirler.
// Brand / Neutral odakta Border - Stroke/focus, Danger (validation) Border - Stroke/danger kullanır.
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
// Figma Standard Text Input: Sm 40px (padding 12), Md 52px (padding 16); değer Body/md 14/20, ikon 16 / 20.
const sizes = [
  { name: "xs", height: "--space-32", px: "--space-8", font: "--font-size-12", line: "--line-height-16", icon: "--size-icon-sm" },
  { name: "sm", height: "--space-40", px: "--space-12", font: "--font-size-14", line: "--line-height-20", icon: "--size-icon-sm" },
  { name: "md", height: "--space-52", px: "--space-16", font: "--font-size-14", line: "--line-height-20", icon: "--size-icon-md" },
  { name: "lg", height: "--space-60", px: "--space-16", font: "--font-size-16", line: "--line-height-24", icon: "--size-icon-md" },
  { name: "xl", height: "--space-68", px: "--space-20", font: "--font-size-16", line: "--line-height-24", icon: "--size-icon-lg" },
  { name: "2xl", height: "--space-72", px: "--space-20", font: "--font-size-18", line: "--line-height-26", icon: "--size-icon-lg" },
];

const read = (file) => fs.readFileSync(`templates/${file}`, "utf-8");
const each = (template) =>
  Object.entries(colors)
    .map(([name, focus]) => template.replace(/__COLOR__/g, name).replace(/__FOCUS__/g, focus))
    .join("\n");

let colorOutput = `.har-input-wrapper {${each(read("color.template.css"))}}`;
let colorAddonOutput = `.har-input-wrapper {${each(read("color.addon.template.css"))}}`;
let radiusOutput = `.har-input-wrapper {${radiuses.map((radius) => read("radius.template.css").replace(/__RADIUS__/g, radius)).join("\n")}}`;
let sizeOutput = `.har-input-wrapper {${sizes
  .map((size) =>
    read("size.template.css")
      .replace(/__SIZE__/g, `size-${size.name}`)
      .replace(/__HEIGHT__/g, size.height)
      .replace(/__PX__/g, size.px)
      .replace(/__FONT__/g, size.font)
      .replace(/__LINE__/g, size.line)
      .replace(/__ICON__/g, size.icon),
  )
  .join("\n")}}`;

fs.writeFileSync("color.css", colorOutput);
fs.writeFileSync("color.addon.css", colorAddonOutput);
fs.writeFileSync("radius.css", radiusOutput);
fs.writeFileSync("size.css", sizeOutput);

finalizeGeneratedCss(["color.css", "color.addon.css", "radius.css", "size.css"]);
