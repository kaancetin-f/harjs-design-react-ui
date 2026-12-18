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

// Figma Status Badge: zemin Background/{Ton}/Weakest, kenar Border/{Ton}/Weaker, metin Text/{Ton}, ikon Icon/{Ton}.
// Dolu işaretler (count, dot, ribbon, filled) rolün Default tonunu, hover Strong tonunu kullanır.
const hue = (name) => ({
  name,
  solid: `--color-background-${name}-default`,
  solidHover: `--color-background-${name}-strong`,
  solidStronger: `--color-background-${name}-stronger`,
  onSolid: "--color-text-on-dark",
  weak: `--color-background-${name}-weakest`,
  soft: `--color-${name}-300`,
  line: `--color-border-${name}`,
  text: `--color-text-${name}`,
  icon: `--color-icon-${name}`,
  a8: `--color-transparent-${name}-8`,
});

const brand = {
  ...hue("brand"),
  name: "primary",
  soft: "--color-primary-300",
};

const neutral = (name) => ({
  ...hue("neutral"),
  name,
  soft: "--color-border-neutral-weaker",
  line: "--color-border-default",
  text: "--color-text-secondary",
  icon: "--color-icon-secondary",
});

const danger = (name) => ({
  ...hue("danger"),
  name,
  weak: "--color-background-danger-weakest",
  soft: "--color-border-danger-weaker",
  line: "--color-border-danger",
  text: "--color-text-danger",
  icon: "--color-icon-danger",
});

const status = (name, role, color) => ({
  ...hue(color),
  name,
  weak: `--color-background-${role}-weakest`,
  soft: `--color-border-${role}-weaker`,
  text: `--color-text-${role}`,
  icon: `--color-icon-${role}`,
});

const tones = [
  brand,
  neutral("secondary"),
  neutral("gray"),
  status("information", "info", "blue"),
  status("success", "success", "green"),
  status("warning", "warning", "orange"),
  danger("danger"),
  danger("red"),
  ...["blue", "purple", "pink", "orange", "yellow", "green", "teal", "cyan"].map(hue),
  {
    name: "white",
    solid: "--color-background-floating",
    solidHover: "--color-background-subtle",
    solidStronger: "--color-border-default",
    onSolid: "--color-text-primary",
    weak: "--color-background-canvas",
    soft: "--color-border-subtle",
    line: "--color-border-default",
    text: "--color-text-primary",
    icon: "--color-icon-primary",
    a8: "--color-transparent-neutral-8",
  },
];

const colorTemplate = fs.readFileSync("templates/color.template.css", "utf-8");

const colorOutput = tones
  .map((tone) =>
    colorTemplate
      .replace(/__COLOR__/g, tone.name)
      .replace(/__SOLID_HOVER__/g, tone.solidHover)
      .replace(/__SOLID_STRONGER__/g, tone.solidStronger)
      .replace(/__ON_SOLID__/g, tone.onSolid)
      .replace(/__SOLID__/g, tone.solid)
      .replace(/__WEAK__/g, tone.weak)
      .replace(/__SOFT__/g, tone.soft)
      .replace(/__LINE__/g, tone.line)
      .replace(/__TEXT__/g, tone.text)
      .replace(/__ICON__/g, tone.icon)
      .replace(/__A8__/g, tone.a8),
  )
  .join("\n");

fs.writeFileSync("color.css", colorOutput);

finalizeGeneratedCss(["color.css"]);
