// Bileşen CSS'inde ham tasarım değeri (px/rem uzunluk, hex/rgb renk, sayısal font-weight, isimli renk) kalmadığını denetler.
// Çalıştırma: npm run lint:css
//
// Kurallar:
// - Uzunluk, renk ve weight değerleri var(--...) token'ı ile yazılır. Ör. border-radius: var(--radius-4).
// - Ham değer yalnızca token tanımlarında yazılabilir: src/assets/css/core/ altındaki token dosyaları ve
//   bileşen içi custom property tanımları (--_<ad>: ...). Bu tanımlarda da ham renk (hex/rgb) yazılamaz.
// - @media / @container sorgularındaki kırılım değerleri, em ve yüzde gibi göreli birimler serbesttir.
// - @font-face ve @property blokları tanım bloğudur, denetlenmez.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const cssRoot = join(root, "src/assets/css");

// Token tanım dosyaları ham değer içerebilir.
const IGNORED = [
  /^core\/tokens\//,
  /^core\/scale\.css$/,
  /\/templates\//,
];

const NAMED_COLORS =
  /(?<![\w-])(white|black|red|blue|green|gray|grey|yellow|orange|purple|pink|silver|navy|teal|cyan|magenta)(?![\w-])/i;
const RULES = [
  {
    name: "uzunluk",
    test: (v) => /(?<![\w#.-])-?\d*\.?\d*[1-9]\d*(px|rem)\b/.test(v),
  },
  { name: "hex renk", test: (v) => /#[0-9a-fA-F]{3,8}\b/.test(v) },
  {
    name: "rgb/hsl renk",
    test: (v) => /\b(rgba?|hsla?|oklch|lab|lch)\(/.test(v),
  },
];

const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (path.endsWith(".css")) files.push(path);
  }
})(cssRoot);

// core/tokens altında tanımlı değişken adları.
const DEFINED = new Set();
for (const name of readdirSync(join(cssRoot, "core/tokens")))
  for (const [, v] of readFileSync(join(cssRoot, "core/tokens", name), "utf8").matchAll(/(--[\w-]+)\s*:/g)) DEFINED.add(v);

const problems = [];

for (const file of files) {
  const rel = relative(cssRoot, file).replaceAll("\\", "/");
  if (IGNORED.some((re) => re.test(rel))) continue;

  // Yorumları satır sayısını koruyarak temizle.
  const source = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, (c) =>
    c.replace(/[^\n]/g, " "),
  );
  const lines = source.split("\n");

  let declaration = null; // çok satırlı değerleri biriktir
  let skipDepth = 0; // @font-face / @property blokları tanım bloğudur, denetlenmez
  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (skipDepth || /^@(font-face|property)\b/.test(trimmed)) {
      skipDepth +=
        (trimmed.match(/\{/g) ?? []).length -
        (trimmed.match(/\}/g) ?? []).length;
      return;
    }
    if (
      !trimmed ||
      trimmed.startsWith("@media") ||
      trimmed.startsWith("@container") ||
      trimmed.startsWith("@supports")
    )
      return;

    if (declaration) {
      declaration.value += ` ${trimmed}`;
    } else {
      const match = trimmed.match(/^(--[\w-]+|[a-z-]+)\s*:\s*(.*)$/);
      if (
        !match ||
        trimmed.endsWith("{") ||
        /^[a-z-]+:[a-z-]+(\(|\s*\{|,)/.test(trimmed)
      )
        return;
      declaration = { prop: match[1], value: match[2], line: index + 1 };
    }

    if (
      !declaration.value.includes(";") &&
      !declaration.value.trim().endsWith("}")
    )
      return;

    const { prop, value, line: lineNo } = declaration;
    declaration = null;

    // Renkler yalnız Colors sayfasındakilerdir: primitive palet (--blue-600) ya da Figma semantic token'ı.
    // core/tokens altında tanımlı olmayan --color-* değişkeni kullanılamaz (kütüphane renk türetmez).
    for (const [, name] of value.matchAll(/var\((--color-[\w-]+)/g))
      if (!DEFINED.has(name))
        problems.push(`${rel}:${lineNo}  ${prop}: ${value.trim()}  (tanımsız renk token'ı ${name})`);

    const clean = value
      .replace(/url\([^)]*\)/g, "")
      .replace(/var\([^()]*\)/g, "");

    // Custom property tanımı ölçek dışı ham uzunluk taşıyabilir ama renk her zaman token'dan gelir.
    if (prop.startsWith("--")) {
      for (const rule of RULES.filter((r) => r.name !== "uzunluk"))
        if (rule.test(clean)) problems.push(`${rel}:${lineNo}  ${prop}: ${value.trim()}  (${rule.name})`);
      return;
    }

    for (const rule of RULES) {
      if (rule.test(clean))
        problems.push(
          `${rel}:${lineNo}  ${prop}: ${value.trim()}  (${rule.name})`,
        );
    }
    if (prop === "font-weight" && /^\d+/.test(clean.trim()))
      problems.push(
        `${rel}:${lineNo}  ${prop}: ${value.trim()}  (font-weight)`,
      );
    if (
      /(color|background|border|outline|fill|stroke|shadow)/.test(prop) &&
      NAMED_COLORS.test(clean)
    )
      problems.push(
        `${rel}:${lineNo}  ${prop}: ${value.trim()}  (isimli renk)`,
      );
  });
}

if (problems.length) {
  console.error(`Token kullanılmayan ${problems.length} değer bulundu:\n`);
  console.error(problems.join("\n"));
  console.error(
    "\nDeğerleri src/assets/css/core/ altındaki token'larla (var(--...)) yazın.",
  );
  process.exit(1);
}

console.log(`CSS token denetimi geçti (${files.length} dosya).`);
