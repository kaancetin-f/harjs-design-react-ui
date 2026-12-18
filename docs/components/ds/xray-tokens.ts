// X-ray için saf yardımcılar: bir elemana uygulanan CSS bildirimlerini stylesheet'lerden bulur
// ve var() zincirini HarJS DS token'ına kadar izler. Caner'in xray.js mantığının React karşılığı.

const DS_TOKEN = /^--(color-|space-|radius-|stroke-|font-|type-|size-|shadow-|line-height-|letter-spacing-|opacity-|motion-|z-index-|(gray|primary|red|orange|yellow|green|teal|cyan|blue|purple|pink)-\d+$|white|black)/;

export const isDsToken = (name: string) => DS_TOKEN.test(name);

type Declaration = { raw: string; specificity: number; order: number; important: boolean };

export function specificity(selector: string): number {
  const flat = selector.replace(/:where\([^)]*\)/g, "").replace(/:(?:is|not|has)\(/g, "(");
  return (
    (flat.match(/#[\w-]+/g) || []).length * 10000 +
    (flat.match(/\.[\w-]+|\[[^\]]+\]|:(?!:)[\w-]+/g) || []).length * 100 +
    (flat.match(/(^|[\s>+~(])(?:[a-z][\w-]*)/gi) || []).length
  );
}

// Native nesting: iç kuralın seçicisi & ile ebeveyne bağlanır.
export function resolveNested(selector: string, parent: string | null): string {
  if (!parent) return selector;
  return selector
    .split(/,(?![^()]*\))/)
    .map((part) => {
      const trimmed = part.trim();
      return trimmed.includes("&") ? trimmed.replace(/&/g, `:is(${parent})`) : `:is(${parent}) ${trimmed}`;
    })
    .join(", ");
}

const SHORTHANDS: Record<string, string[]> = {
  "background-color": ["background"],
  "border-top-color": ["border-color", "border-top", "border"],
  "border-top-width": ["border-width", "border-top", "border"],
  "padding-top": ["padding"],
  "padding-right": ["padding"],
  "padding-bottom": ["padding"],
  "padding-left": ["padding"],
  "row-gap": ["gap"],
  "border-top-left-radius": ["border-radius"],
};

function matches(el: Element, selector: string): boolean {
  try {
    return el.matches(selector.replace(/::?(before|after|placeholder|marker)\b/g, ""));
  } catch {
    return false;
  }
}

export function declarations(el: Element, property: string): Declaration[] {
  const results: Declaration[] = [];
  const names = [property, ...(SHORTHANDS[property] ?? [])];
  let order = 0;

  const walk = (rules: CSSRuleList, parent: string | null) => {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSStyleRule) {
        const selector = resolveNested(rule.selectorText, parent);
        if (matches(el, selector)) {
          for (const name of names) {
            const raw = rule.style.getPropertyValue(name);
            if (!raw) continue;
            results.push({
              raw,
              specificity: specificity(selector),
              order: order++,
              important: rule.style.getPropertyPriority(name) === "important",
            });
            break;
          }
        }
        if (rule.cssRules?.length) walk(rule.cssRules, selector);
        continue;
      }
      if (rule instanceof CSSMediaRule && !window.matchMedia(rule.conditionText).matches) continue;
      const grouping = rule as CSSGroupingRule;
      if (grouping.cssRules) walk(grouping.cssRules, parent);
    }
  };

  for (const sheet of Array.from(document.styleSheets)) {
    try {
      walk(sheet.cssRules, null);
    } catch {
      /* başka origin'den gelen stylesheet okunamaz */
    }
  }

  const inline = (el as HTMLElement).style?.getPropertyValue(property);
  if (inline) results.push({ raw: inline, specificity: 1_000_000, order: order++, important: false });

  return results.sort(
    (a, b) => Number(b.important) - Number(a.important) || b.specificity - a.specificity || b.order - a.order,
  );
}

// var(--_x) gibi bileşen içi değişkenleri DS token'ına kadar izler.
export function tokensIn(el: Element, raw: string, seen = new Set<string>()): string[] {
  const found: string[] = [];
  for (const match of raw.matchAll(/var\(\s*(--[\w-]+)/g)) {
    const name = match[1];
    if (seen.has(name)) continue;
    if (isDsToken(name)) {
      if (!found.includes(name)) found.push(name);
      continue;
    }
    const next = new Set(seen).add(name);
    for (let node: Element | null = el; node; node = node.parentElement) {
      const decl = declarations(node, name)[0];
      if (!decl) continue;
      for (const token of tokensIn(node, decl.raw, next)) if (!found.includes(token)) found.push(token);
      break;
    }
  }
  return found;
}

const INHERITED = new Set(["color", "font-family", "font-size", "font-weight", "line-height", "letter-spacing", "font", "fill"]);

export function tokensFor(el: Element, property: string): string[] {
  // Kalıtılan özelliklerde değer bir üst elemandan gelebilir; ilk bildirimi bulana kadar yukarı çık.
  for (let node: Element | null = el; node; node = INHERITED.has(property) ? node.parentElement : null) {
    const decl = declarations(node, property)[0];
    if (decl) return tokensIn(node, decl.raw);
    if (node.classList.contains("preview")) break;
  }
  return [];
}
