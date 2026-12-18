// Tasarım token kaynağından (tokens.json) core token CSS dosyalarını üretir.
// Çalıştırma: npm run tokens  (ya da node src/scripts/tokens/generate.mjs)
//
// tokens.json, Figma'daki "HarJS Design System" dosyasının Primitive (Default / TRT Brand / Kaşif)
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

function colorLines(palette, prefix = "--primitive") {
  const lines = [];
  for (const [name, value] of Object.entries(palette)) {
    if (typeof value === "string") lines.push(`${prefix}-${name}: ${value};`);
    else
      for (const [step, hex] of Object.entries(value))
        lines.push(`${prefix}-${name}-${step}: ${hex};`);
  }
  return lines;
}

// Figma code syntax: primary ailesi --color-primary-*, diğer aileler --<aile>-*.
function publicColorLines(palette) {
  const lines = [];
  for (const [name, value] of Object.entries(palette)) {
    if (typeof value === "string") {
      lines.push(`--${name}: var(--primitive-${name});`);
      continue;
    }
    const pub = name === "primary" ? "--color-primary" : `--${name}`;
    for (const step of Object.keys(value))
      lines.push(`${pub}-${step}: var(--primitive-${name}-${step});`);
  }
  return lines;
}

const weightRoles = Object.entries(tokens.fontWeightRole).map(
  ([role, weight]) => `--font-weight-${role}: var(--font-weight-${weight});`,
);

let primitives = HEADER;
primitives +=
  "\n/* Değişmez primitive katmanı. Bileşenler bunları doğrudan kullanmaz; semantic token'lar buraya bağlanır. */\n";
primitives += block(":root", [
  ...colorLines(color),
  "",
  ...Object.entries(fontFamily).map(
    ([k, v]) => `--primitive-font-family-${k}: ${family(v, k)};`,
  ),
  ...Object.entries(fontWeight).map(
    ([k, v]) => `--primitive-font-weight-${k}: ${v};`,
  ),
]);
primitives +=
  "\n/* Figma code syntax adlarıyla public primitive token'lar */\n";
primitives += block(":root", [
  ...publicColorLines(color),
  "",
  ...Object.entries(radius).map(([k, v]) => `--radius-${k}: ${px(v)};`),
  "",
  ...Object.entries(space).map(([k, v]) => `--space-${k}: ${px(v)};`),
  "",
  ...Object.entries(stroke).map(([k, v]) => `--stroke-${k}: ${px(v)};`),
  "",
  ...Object.keys(fontFamily).map(
    (k) => `--font-family-${k}: var(--primitive-font-family-${k});`,
  ),
  ...Object.keys(fontWeight).map(
    (k) => `--font-weight-${k}: var(--primitive-font-weight-${k});`,
  ),
  ...weightRoles,
  "",
  ...Object.entries(tokens.opacity).map(([k, v]) => `--opacity-${k}: ${v};`),
  "",
  ...Object.entries(tokens.alpha).flatMap(([base, steps]) =>
    steps.map((s) =>
      s === 100
        ? `--${base}-alpha-${s}: var(--primitive-${base});`
        : `--${base}-alpha-${s}: color-mix(in srgb, var(--primitive-${base}) ${s}%, transparent);`,
    ),
  ),
]);

for (const [brand, overrides] of Object.entries(tokens.brands)) {
  const lines = [...colorLines(overrides.color ?? {})];
  for (const [k, v] of Object.entries(overrides.fontFamily ?? {}))
    lines.push(`--primitive-font-family-${k}: ${family(v, k)};`);
  for (const [k, v] of Object.entries(overrides.fontWeight ?? {}))
    lines.push(`--primitive-font-weight-${k}: ${v};`);
  // Alt ağaçta kullanılan markada alias'lar yeniden çözülsün diye public adlar da tekrar yazılır.
  lines.push("", ...publicColorLines(overrides.color ?? {}));
  lines.push(
    ...Object.keys(fontFamily).map(
      (k) => `--font-family-${k}: var(--primitive-font-family-${k});`,
    ),
  );
  lines.push(
    ...Object.keys(fontWeight).map(
      (k) => `--font-weight-${k}: var(--primitive-font-weight-${k});`,
    ),
  );
  lines.push(...weightRoles);
  primitives +=
    `\n/* Marka: ${brand} */\n` + block(`[data-brand="${brand}"]`, lines);
}
// #endregion

// #region Semantic
function semanticValue(ref) {
  const [name, alpha] = ref.split("/");
  const value = `var(--primitive-${name})`;
  return alpha === undefined
    ? value
    : `color-mix(in srgb, ${value} ${alpha}%, transparent)`;
}

// Uyarlanır palet rampaları: --color-<renk>-<ton> light'ta aynı tonu, dark'ta aynalanmış tonu kullanır.
const { hues, darkMirror, darkMirrorExtra } = tokens.adaptive;
const adaptiveEntries = hues.flatMap((hue) =>
  Object.keys(color[hue]).map((step) => {
    const mirrored = darkMirrorExtra[hue]?.[step] ?? darkMirror[step] ?? step;
    return [`color-${hue}-${step}`, [`${hue}-${step}`, `${hue}-${mirrored}`]];
  }),
);
const semanticEntries = [...Object.entries(tokens.semantic), ...adaptiveEntries];
const light = semanticEntries.map(([n, [l]]) => `--${n}: ${semanticValue(l)};`);
const dark = semanticEntries
  .filter(([, [l, d]]) => l !== d)
  .map(([n, [, d]]) => `--${n}: ${semanticValue(d)};`);

let semantic = HEADER;
semantic +=
  "\n/* Light (varsayılan). [data-brand] alt ağaçlarında alias'lar yeni marka primitive'leriyle yeniden çözülür. */\n";
semantic += block(':root,\n[data-theme="light"],\n[data-brand]', ["color-scheme: light;", ...light]);
semantic += "\n/* Dark */\n";
semantic += block('[data-theme="dark"],\n[data-theme="dark"] [data-brand]', [
  "color-scheme: dark;",
  ...dark,
]);
semantic += "\n@media (prefers-color-scheme: dark) {\n";
semantic += block(
  ':root:not([data-theme="light"]),\n  :root:not([data-theme="light"]) [data-brand]:not([data-theme="light"])',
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

let typography = HEADER;
const typeLines = [
  "/* Font size ölçeği (text style'lardan) */",
  ...sizes.map((s) => `--font-size-${key(s)}: ${px(s)};`),
  "",
  "/* Line height ölçeği (text style'lardan) */",
  ...lineHeights.map((l) => `--line-height-${key(l)}: ${px(l)};`),
];
for (const s of styles) {
  const k = `--type-${slug(s.name)}`;
  typeLines.push(
    "",
    `/* ${s.name} */`,
    `${k}-family: var(--font-family-${s.family});`,
    `${k}-size: var(--font-size-${key(s.size)});`,
    `${k}-line-height: var(--line-height-${key(s.lineHeight)});`,
    `${k}-weight: var(--font-weight-${s.role});`,
    `${k}-letter-spacing: ${s.letterSpacing};`,
  );
}
typography += "\n" + block(":root", typeLines);
typography += "\n/* Text style yardımcı sınıfları */\n";
for (const s of styles) {
  const k = `--type-${slug(s.name)}`;
  typography += block(`.har-type-${slug(s.name)}`, [
    `font-family: var(${k}-family);`,
    `font-size: var(${k}-size);`,
    `line-height: var(${k}-line-height);`,
    `font-weight: var(${k}-weight);`,
    `letter-spacing: var(${k}-letter-spacing);`,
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
