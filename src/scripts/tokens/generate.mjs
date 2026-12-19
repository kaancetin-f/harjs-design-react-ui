// Tasarım token kaynağından (tokens.json) core token CSS dosyalarını üretir.
// Çalıştırma: npm run tokens  (ya da node src/scripts/tokens/generate.mjs)
//
// tokens.json, Figma'daki "HarJS Design System" dosyasının Primitive (Default)
// ve Semantic (Light / Dark) koleksiyonlarının birebir karşılığıdır. CSS adları Figma'daki
// WEB code syntax değerleriyle aynıdır (ör. Text/primary -> --color-text-primary).
// Çıktılar src/assets/css/core/tokens/ altına yazılır ve elle düzenlenmez.
import { execSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(here, "../../assets/css/core/tokens");
const tokens = JSON.parse(readFileSync(resolve(here, "tokens.json"), "utf8"));

const HEADER =
  "/* src/scripts/tokens/tokens.json kaynağından üretildi (npm run tokens). Elle düzenlemeyin. */\n";

// Marka fontu yüklenmemişse sistem fontuna düşülür.
const FALLBACK = {
  sans: 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  mono: '"JetBrainsMono-Regular", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
};

const family = (name, key) =>
  `"${name}", ${key === "code" ? FALLBACK.mono : FALLBACK.sans}`;
const px = (n) => (n === 0 ? "0px" : `${Math.round(n * 1000) / 1000}px`);
const key = (n) => String(n).replace(".", "-");
const block = (selector, lines, indent = "") =>
  `${indent}${selector} {\n${lines.map((l) => (l ? `${indent}  ${l}` : "")).join("\n")}\n${indent}}\n`;

// #region Primitive
const { color, radius, space, stroke, fontFamily, fontWeight } =
  tokens.primitive;

// Tek kalıp: ham palet --<aile>-<ton> (temadan bağımsız), temaya göre değişen her şey --color-* (semantic.css).
function colorLines(palette) {
  const lines = [];
  for (const [name, value] of Object.entries(palette)) {
    if (typeof value === "string") lines.push(`--${name}: ${value};`);
    else
      for (const [step, hex] of Object.entries(value))
        lines.push(`--${name}-${step}: ${hex};`);
  }
  return lines;
}

// Değişkenden değişken türetilmez: her token ham değerini taşır.
const weightRoles = Object.entries(tokens.fontWeightRole).map(
  ([role, weight]) => `--font-weight-${role}: ${fontWeight[weight]};`,
);

// #rrggbb + yüzde → #rrggbbaa
const hexAlpha = (hex, percent) =>
  `${hex}${Math.round((percent / 100) * 255)
    .toString(16)
    .padStart(2, "0")}`;

let primitives = HEADER;
primitives +=
  "\n/* Primitive katman: ham değerler, temadan bağımsız. Bileşenler renkte bunları değil --color-* token'larını kullanır. */\n";
primitives += block(":root", [
  ...colorLines(color),
  "",
  ...Object.entries(radius).map(([k, v]) => `--radius-${k}: ${px(v)};`),
  "",
  ...Object.entries(space).map(([k, v]) => `--space-${k}: ${px(v)};`),
  "",
  ...Object.entries(stroke).map(([k, v]) => `--stroke-${k}: ${px(v)};`),
  "",
  ...Object.entries(fontFamily).map(
    ([k, v]) => `--font-family-${k}: ${family(v, k)};`,
  ),
  ...Object.entries(fontWeight).map(([k, v]) => `--font-weight-${k}: ${v};`),
  ...weightRoles,
  "",
  ...Object.entries(tokens.opacity).map(([k, v]) => `--opacity-${k}: ${v};`),
  "",
  ...Object.entries(tokens.alpha).flatMap(([base, steps]) =>
    steps
      .filter((s) => s < 100)
      .map((s) => `--${base}-alpha-${s}: ${hexAlpha(color[base], s)};`),
  ),
]);

// #endregion

// #region Semantic
// Semantic token'lar da ham değeri taşır; kaynağı yanında yorum olarak yazılır.
function paletteHex(name) {
  const match = name.match(/^(.*)-(\d+)$/);
  const hex = match && typeof color[match[1]] === "object" ? color[match[1]][match[2]] : color[name];
  if (typeof hex !== "string") throw new Error(`Palette'te yok: ${name}`);
  return hex;
}
function semanticValue(ref) {
  const [name, alpha] = ref.split("/");
  const hex = paletteHex(name);
  return `${alpha === undefined ? hex : hexAlpha(hex, Number(alpha))}; /* ${ref} */`;
}

// Uyarlanır palet rampaları: --color-<renk>-<ton> light'ta aynı tonu, dark'ta aynalanmış tonu kullanır.
const { hues, darkMirror, darkMirrorExtra } = tokens.adaptive;
const adaptiveEntries = hues.flatMap((hue) =>
  Object.keys(color[hue]).map((step) => {
    const mirrored = darkMirrorExtra[hue]?.[step] ?? darkMirror[step] ?? step;
    return [`color-${hue}-${step}`, [`${hue}-${step}`, `${hue}-${mirrored}`]];
  }),
);
// color prop'u için rol zinciri: --color-<rol>-<renk>-<kademe> (ör. --color-background-blue-default).
const roleEntries = tokens.roleHues.hues.flatMap((hue) =>
  Object.entries(tokens.roleHues.recipe).map(([role, [l, d]]) => {
    const [group, ...rest] = role.split("-");
    const name = ["color", group, hue, ...rest].join("-");
    const ref = (v) => {
      const [step, alpha] = v.split("/");
      return `${hue}-${step}${alpha === undefined ? "" : `/${alpha}`}`;
    };
    return [name, [ref(l), ref(d)]];
  }),
);
const semanticEntries = [...Object.entries(tokens.semantic), ...roleEntries, ...adaptiveEntries];
const light = semanticEntries.map(([n, [l]]) => `--${n}: ${semanticValue(l)}`);
const dark = semanticEntries
  .filter(([, [l, d]]) => l !== d)
  .map(([n, [, d]]) => `--${n}: ${semanticValue(d)}`);

let semantic = HEADER;
semantic +=
  "\n/* Light (varsayılan) */\n";
semantic += block(':root,\n[data-theme="light"]', ["color-scheme: light;", ...light]);
semantic += "\n/* Dark */\n";
semantic += block('[data-theme="dark"]', [
  "color-scheme: dark;",
  ...dark,
]);
semantic += "\n@media (prefers-color-scheme: dark) {\n";
semantic += block(
  ':root:not([data-theme="light"])',
  ["color-scheme: dark;", ...dark],
  "  ",
);
semantic += "}\n";
// #endregion

// #region Typography
const styles = tokens.textStyles;
const sizes = [...new Set(styles.map((s) => s.size))].sort((a, b) => a - b);
const lineHeights = [...new Set(styles.map((s) => s.lineHeight))].sort(
  (a, b) => a - b,
);
const slug = (v) =>
  v
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// Figma letter spacing'i font boyutunun yüzdesidir; em olarak yazılınca her boyutta aynı oranı verir.
const percentOf = (s) => {
  const v = String(s.letterSpacing);
  const n = parseFloat(v);
  const pct = v.endsWith("em") ? n * 100 : (n / s.size) * 100;
  return Math.round(pct * 10) / 10;
};
const spacingKey = (pct) =>
  pct === 0 ? "0" : `${pct < 0 ? "minus-" : ""}${key(Math.abs(pct))}`;
const spacings = [...new Set(styles.map(percentOf))].sort((a, b) => a - b);

let typography = HEADER;
const typeLines = [
  "/* Font size ölçeği (text style'lardan) */",
  ...sizes.map((s) => `--font-size-${key(s)}: ${px(s)};`),
  "",
  "/* Line height ölçeği (text style'lardan) */",
  ...lineHeights.map((l) => `--line-height-${key(l)}: ${px(l)};`),
  "",
  "/* Letter spacing ölçeği (Figma yüzdesi, em) */",
  ...spacings.map((p) => `--letter-spacing-${spacingKey(p)}: ${p === 0 ? "0" : `${Math.round(p * 10) / 1000}em`};`),
];
typography += "\n" + block(":root", typeLines);
typography += "\n/* Text style yardımcı sınıfları */\n";
for (const s of styles) {
  typography += block(`.har-type-${slug(s.name)}`, [
    `font-family: var(--font-family-${s.family});`,
    `font-size: var(--font-size-${key(s.size)});`,
    `line-height: var(--line-height-${key(s.lineHeight)});`,
    `font-weight: var(--font-weight-${s.role});`,
    `letter-spacing: var(--letter-spacing-${spacingKey(percentOf(s))});`,
  ]);
}
// #endregion

// #region Effects
let effects = HEADER;
effects +=
  "\n" +
  block(
    ":root",
    Object.entries(tokens.effects).map(([n, v]) => `--shadow-${n}: ${v};`),
  );
// #endregion

mkdirSync(outDir, { recursive: true });
writeFileSync(resolve(outDir, "primitives.css"), primitives);
writeFileSync(resolve(outDir, "semantic.css"), semantic);
writeFileSync(resolve(outDir, "typography.css"), typography);
writeFileSync(resolve(outDir, "effects.css"), effects);
execSync(`npx prettier --write "${outDir}"`, { stdio: "ignore" });

console.log(
  `${semanticEntries.length} semantic/rampa token, ${styles.length} text style, ${Object.keys(tokens.effects).length} efekt üretildi.`,
);
