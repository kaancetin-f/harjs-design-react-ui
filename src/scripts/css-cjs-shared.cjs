const { execSync } = require("child_process");
const fs = require("fs");

// Figma rol zinciri yalnız Brand, Neutral ve Danger için tanımlı. Diğer palet renkleri (color="blue")
// Colors sayfasındaki primitive tonları doğrudan kullanır; kütüphane bunlar için ayrı değişken üretmez.
const PALETTE_HUES = ["blue", "purple", "pink", "orange", "yellow", "green", "teal", "cyan"];

// "--blue-500/8" gibi alfa notasyonu (tokens.json ile aynı yazım) üretilen CSS'te color-mix'e çevrilir.
const resolveAlpha = (css) =>
  css
    .replace(/var\((--[a-z]+-\d+)\/0\)/g, "transparent")
    .replace(/var\((--[a-z]+-\d+)\/(\d+)\)/g, "color-mix(in srgb, var($1) $2%, transparent)");

// Palet rengi için rol tarifi (Figma Danger tarifiyle aynı tonlar).
const paletteRole = (hue) => ({
  name: hue,
  solid: `--${hue}-600`,
  solidHover: `--${hue}-700`,
  solidPressed: `--${hue}-800`,
  solidStronger: `--${hue}-800`,
  fill: `--${hue}-600`,
  tone: `--${hue}-700`,
  text: `--${hue}-700`,
  subtleText: `--${hue}-700`,
  icon: `--${hue}-700`,
  border: `--${hue}-700`,
  line: `--${hue}-700`,
  focus: `--${hue}-700`,
  soft: `--${hue}-300`,
  subtle: `--${hue}-50`,
  weak: `--${hue}-50`,
  track: `--${hue}-50`,
  onSolid: "--color-text-on-dark",
  onFill: "--color-text-on-dark",
  a0: `--${hue}-500/0`,
  a8: `--${hue}-500/8`,
  a12: `--${hue}-500/12`,
});

const finalizeGeneratedCss = (files) => {
  try {
    for (const file of files) {
      fs.writeFileSync(file, resolveAlpha(fs.readFileSync(file, "utf8")));
      execSync(`npx prettier --write ${file}`, { stdio: "inherit" });
    }

    execSync("npm run no-css-build", { stdio: "inherit" });
  } catch (err) {
    console.error("[css.cjs] formatting/build failed:", err.message);
  }
};

module.exports = {
  PALETTE_HUES,
  paletteRole,
  resolveAlpha,
  finalizeGeneratedCss,
};
