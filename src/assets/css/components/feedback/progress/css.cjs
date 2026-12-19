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

// Figma Linear Progress: iz Background/{Rol}/Weakest, dolgu Background/{Rol}/Default.
// primary → Brand, gray → Neutral, red → Danger, diğer palet renkleri kendi rol zinciri.
const role = (name) => ({
  name,
  track: `--color-background-${name}-weakest`,
  fill: `--color-background-${name}-default`,
  text: `--color-text-${name}`,
  onFill: "--color-text-on-dark",
});

const colors = [
  { ...role("brand"), name: "primary" },
  { ...role("neutral"), name: "gray", text: "--color-text-primary" },
  { ...role("danger"), name: "red" },
  ...["blue", "purple", "pink", "orange", "yellow", "green", "teal", "cyan"].map(role),
  {
    name: "white",
    track: "--color-transparent-neutral-12",
    fill: "--color-background-canvas",
    text: "--color-text-primary",
    onFill: "--color-text-primary",
  },
];

const colorTemplate = fs.readFileSync("templates/color.template.css", "utf-8");

const colorOutput = `.har-progress {${colors
  .map((color) =>
    colorTemplate
      .replace(/__COLOR__/g, color.name)
      .replace(/__TRACK__/g, color.track)
      .replace(/__FILL__/g, color.fill)
      .replace(/__TEXT__/g, color.text)
      .replace(/__ON_FILL__/g, color.onFill),
  )
  .join("\n")}}`;

fs.writeFileSync("color.css", colorOutput);

finalizeGeneratedCss(["color.css"]);
