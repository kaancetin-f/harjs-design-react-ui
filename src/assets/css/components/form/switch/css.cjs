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

// Figma Switch Md: track 36×20, thumb 16, iç boşluk 2px. Off: Background/Neutral/Weak; On: Brand Default/Strong/Stronger.
const role = (hue) => ({
  solid: `--color-background-${hue}-default`,
  solidHover: `--color-background-${hue}-strong`,
  solidPressed: `--color-background-${hue}-stronger`,
  border: `--color-border-${hue}`,
  a8: `--color-transparent-${hue}-8`,
  a12: `--color-transparent-${hue}-12`,
  subtle: `--color-background-${hue}-weakest`,
});
const colors = {
  primary: role("brand"),
  gray: { ...role("neutral"), border: "--color-border-strong", subtle: "--color-background-neutral-weaker" },
  red: role("danger"),
  ...Object.fromEntries(
    ["blue", "purple", "pink", "orange", "yellow", "green", "teal", "cyan"].map((hue) => [hue, role(hue)]),
  ),
  white: {
    ...role("neutral"),
    solid: "--color-background-canvas",
    solidHover: "--color-background-neutral-weakest",
    solidPressed: "--color-background-neutral-weaker",
    border: "--color-border-default",
    subtle: "--color-background-canvas",
  },
};
const radiuses = ["0", "2", "4", "6", "8", "12", "16", "20", "40", "full"];
const sizes = [
  { name: "xs", trackW: "--space-28", trackH: "--space-16", thumb: "--space-12", font: "--font-size-12", line: "--line-height-16" },
  { name: "sm", trackW: "--space-36", trackH: "--space-20", thumb: "--space-16", font: "--font-size-14", line: "--line-height-20" },
  { name: "md", trackW: "--space-44", trackH: "--space-24", thumb: "--space-20", font: "--font-size-16", line: "--line-height-24" },
];

const read = (file) => fs.readFileSync(`templates/${file}`, "utf-8");
const fill = (template, [name, t]) =>
  template
    .replace(/__COLOR__/g, name)
    .replace(/__SOLID_HOVER__/g, t.solidHover)
    .replace(/__SOLID_PRESSED__/g, t.solidPressed)
    .replace(/__SOLID__/g, t.solid)
    .replace(/__BORDER__/g, t.border)
    .replace(/__A8__/g, t.a8)
    .replace(/__A12__/g, t.a12)
    .replace(/__SUBTLE__/g, t.subtle);
const each = (template) => Object.entries(colors).map((entry) => fill(template, entry)).join("\n");

const colorOutput = `/* Açık (On) durumdaki track renkleri. */
.har-switch-wrapper > label {
  > input:checked + .har-switch {${each(read("color.template.css"))}}
  &:hover > input:checked:not(:disabled) + .har-switch {${each(read("color.hover.template.css"))}}
  &:active > input:checked:not(:disabled) + .har-switch {${each(read("color.active.template.css"))}}
}`;
const radiusOutput = `.har-switch, .har-switch > .handle {${radiuses.map((radius) => read("radius.template.css").replace(/__RADIUS__/g, radius)).join("\n")}}`;
const sizeOutput = `.har-switch {${sizes
  .map((size) =>
    read("size.template.css")
      .replace(/__SIZE__/g, `size-${size.name}`)
      .replace(/__TRACK_W__/g, size.trackW)
      .replace(/__TRACK_H__/g, size.trackH)
      .replace(/__THUMB__/g, size.thumb)
      .replace(/__FONT__/g, size.font)
      .replace(/__LINE__/g, size.line),
  )
  .join("\n")}}`;

fs.writeFileSync("color.css", colorOutput);
fs.writeFileSync("radius.css", radiusOutput);
fs.writeFileSync("size.css", sizeOutput);

finalizeGeneratedCss(["color.css", "radius.css", "size.css"]);
