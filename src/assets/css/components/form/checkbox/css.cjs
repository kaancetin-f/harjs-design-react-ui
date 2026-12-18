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

// Figma Checkbox / Radio: seçili kontrol Brand/Default, Strong, Stronger; çerçeve Border - Stroke/brand.
// color prop'u aynı rol zincirini kendi rengiyle izler (Brand = primary, Neutral = gray, Danger = red).
const role = (hue) => ({
  solid: `--color-background-${hue}-default`,
  solidHover: `--color-background-${hue}-strong`,
  solidPressed: `--color-background-${hue}-stronger`,
  tone: `--color-icon-${hue}`,
  border: `--color-border-${hue}`,
  a0: `--color-transparent-${hue}-0`,
  a8: `--color-transparent-${hue}-8`,
  a12: `--color-transparent-${hue}-12`,
  subtle: `--color-background-${hue}-weakest`,
});
const colors = {
  primary: role("brand"),
  gray: {
    ...role("neutral"),
    tone: "--color-icon-primary",
    border: "--color-border-strong",
    subtle: "--color-background-neutral-weaker",
  },
  red: role("danger"),
  ...Object.fromEntries(
    ["blue", "purple", "pink", "orange", "yellow", "green", "teal", "cyan"].map((hue) => [hue, role(hue)]),
  ),
  white: {
    ...role("neutral"),
    solid: "--color-background-canvas",
    solidHover: "--color-background-neutral-weakest",
    solidPressed: "--color-background-neutral-weaker",
    tone: "--color-icon-primary",
    border: "--color-border-default",
    subtle: "--color-background-canvas",
  },
};
const radiuses = ["0", "2", "4", "6", "8", "12", "16", "20", "40", "full"];
// Figma Md: 20px kontrol, 12px işaret, Body/md etiket. xs ve md aynı orantıyla devam eder.
const sizes = [
  { name: "xs", box: "--size-icon-sm", mark: "--size-icon-xs", font: "--font-size-12", line: "--line-height-16" },
  { name: "sm", box: "--size-icon-md", mark: "--space-12", font: "--font-size-14", line: "--line-height-20" },
  { name: "md", box: "--size-icon-lg", mark: "--size-icon-sm", font: "--font-size-16", line: "--line-height-24" },
];

const read = (file) => fs.readFileSync(`templates/${file}`, "utf-8");
const fill = (template, [name, t]) =>
  template
    .replace(/__COLOR__/g, name)
    .replace(/__SOLID_HOVER__/g, t.solidHover)
    .replace(/__SOLID_PRESSED__/g, t.solidPressed)
    .replace(/__SOLID__/g, t.solid)
    .replace(/__TONE__/g, t.tone)
    .replace(/__BORDER__/g, t.border)
    .replace(/__A0__/g, t.a0)
    .replace(/__A8__/g, t.a8)
    .replace(/__A12__/g, t.a12)
    .replace(/__SUBTLE__/g, t.subtle);
const each = (template) => Object.entries(colors).map((entry) => fill(template, entry)).join("\n");

const selected = `input:is(:checked, [type="checkbox"]:indeterminate)`;
const colorOutput = `/* Seçili kontrolün renkleri (Figma Selection = Checked / Indeterminate / Selected). */
.har-checkbox-wrapper > label {
  > ${selected} + span > .har-checkbox {${each(read("color.template.css"))}}
  &:hover > ${selected}:not(:disabled) + span > .har-checkbox {${each(read("color.hover.template.css"))}}
  &:active > ${selected}:not(:disabled) + span > .har-checkbox {${each(read("color.active.template.css"))}}
}`;
const radiusOutput = `.har-checkbox {${radiuses.map((radius) => read("radius.template.css").replace(/__RADIUS__/g, radius)).join("\n")}}`;
const sizeOutput = `.har-checkbox {${sizes
  .map((size) =>
    read("size.template.css")
      .replace(/__SIZE__/g, `size-${size.name}`)
      .replace(/__BOX__/g, size.box)
      .replace(/__MARK__/g, size.mark)
      .replace(/__FONT__/g, size.font)
      .replace(/__LINE__/g, size.line),
  )
  .join("\n")}}`;

fs.writeFileSync("color.css", colorOutput);
fs.writeFileSync("radius.css", radiusOutput);
fs.writeFileSync("size.css", sizeOutput);

finalizeGeneratedCss(["color.css", "radius.css", "size.css"]);
