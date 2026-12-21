const { execSync } = require("child_process");
const fs = require("fs");

// Figma rol zinciri yalnız Brand, Neutral ve Danger için tanımlı. Diğer palet renkleri (color="blue")
// Colors sayfasındaki primitive tonları doğrudan kullanır; kütüphane bunlar için ayrı değişken üretmez.
const PALETTE_HUES = ["blue", "purple", "pink", "orange", "yellow", "green", "teal", "cyan"];

// "--blue-500/8" gibi alfa notasyonu (tokens.json ile aynı yazım) üretilen CSS'te color-mix'e çevrilir.
// "--blue-700|--blue-400" çifti light-dark()'a çevrilir: ilk ton light, ikincisi dark temada kullanılır.
// color-scheme semantic.css'teki data-theme seçicilerinden miras alındığı için önizleme gibi iç temalara da uyar.
const resolveAlpha = (css) =>
  css
    .replace(/var\((--[a-z]+-\d+)\|(--[a-z]+-\d+)\)/g, "light-dark(var($1), var($2))")
    .replace(/var\((--[a-z]+-\d+)\/0\)/g, "transparent")
    .replace(/var\((--[a-z]+-\d+)\/(\d+)\)/g, "color-mix(in srgb, var($1) $2%, transparent)");

// Palet rengi için rol tarifi: Figma Danger zincirinin light ve dark tonları (metin/ikon/kenar 700 → 400,
// zayıf zemin 50 → 950, yumuşak kenar 300 → 700). Dolu zeminler iki temada da aynıdır.
const pair = (hue, light, dark) => `--${hue}-${light}|--${hue}-${dark}`;

const paletteRole = (hue) => ({
  name: hue,
  solid: `--${hue}-600`,
  solidHover: `--${hue}-700`,
  solidPressed: `--${hue}-800`,
  solidStronger: `--${hue}-800`,
  fill: `--${hue}-600`,
  tone: pair(hue, 700, 400),
  text: pair(hue, 700, 400),
  subtleText: pair(hue, 700, 400),
  icon: pair(hue, 700, 400),
  border: pair(hue, 700, 400),
  line: pair(hue, 700, 400),
  focus: pair(hue, 700, 400),
  soft: pair(hue, 300, 700),
  subtle: pair(hue, 50, 950),
  weak: pair(hue, 50, 950),
  track: pair(hue, 50, 950),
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
