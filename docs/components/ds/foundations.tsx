// Foundations sayfaları: değerler doğrudan src/scripts/tokens/tokens.json'dan okunur,
// böylece docs ile token CSS'i hep aynı kaynaktan beslenir.
import tokens from "../../../src/scripts/tokens/tokens.json";
import descriptions from "@/lib/typography-descriptions.json";

type Palette = Record<string, string | Record<string, string>>;

const palette = tokens.primitive.color as Palette;
const semantic = tokens.semantic as unknown as Record<string, [string, string]>;

const slug = (v: string) =>
  v
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const title = (v: string) => v.charAt(0).toUpperCase() + v.slice(1);

function hexOf(ref: string): string {
  const [name] = ref.split("/");
  const match = name.match(/^([a-z]+)-(\d+)$/);
  if (match) {
    const family = palette[match[1]];
    return typeof family === "object" ? family[match[2]] : "";
  }
  const single = palette[name];
  return typeof single === "string" ? single : "";
}

const refLabel = (ref: string) => {
  const [name, alpha] = ref.split("/");
  return `${name.replace(/-(\d+)$/, "/$1")}${alpha ? ` · ${alpha}%` : ""}`;
};

// #region Colors
export function PrimitivePalette() {
  return (
    <div className="ds-foundation">
      {Object.entries(palette)
        .filter(([, value]) => typeof value === "object")
        .map(([family, steps]) => (
          <section key={family} className="ds-palette">
            <h3>{family === "primary" ? "Primary / Brand" : title(family)}</h3>
            <div className="ds-swatches">
              {Object.entries(steps as Record<string, string>).map(([step, hex]) => (
                <figure key={step} className="ds-swatch">
                  <span style={{ background: `var(--${family}-${step})` }} />
                  <figcaption>
                    <code>{step}</code>
                    <small>{hex}</small>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        ))}
    </div>
  );
}

const SEMANTIC_GROUPS = ["text", "icon", "background", "border", "transparent", "data", "overlay"];

export function SemanticColors() {
  return (
    <div className="ds-foundation">
      {SEMANTIC_GROUPS.map((group) => {
        const entries = Object.entries(semantic).filter(([name]) =>
          group === "overlay" ? name === "color-overlay" : name.startsWith(`color-${group}-`),
        );
        if (!entries.length) return null;
        return (
          <section key={group} className="ds-semantic">
            <h3>{group}</h3>
            <div className="ds-semantic-head">
              <span>Token</span>
              <span>Light</span>
              <span>Dark</span>
            </div>
            {entries.map(([name, [light, dark]]) => (
              <div key={name} className="ds-semantic-row">
                <code>--{name}</code>
                {[light, dark].map((ref, index) => (
                  <div key={index} className="ds-semantic-cell" data-theme={index === 0 ? "light" : "dark"}>
                    <span className="ds-chip" style={{ background: `var(--${name})` }} />
                    <div>
                      <strong>{refLabel(ref)}</strong>
                      <small>{hexOf(ref)}</small>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}
// #endregion

// #region Spacing & geometry
export function SpaceScale() {
  const entries = Object.entries(tokens.primitive.space).sort((a, b) => a[1] - b[1]);
  const max = Math.max(...entries.map(([, v]) => v));
  return (
    <div className="ds-scale">
      {entries.map(([key, value]) => (
        <div key={key} className="ds-scale-row">
          <code>--space-{key}</code>
          <span>{value}px</span>
          <div className="ds-bar">
            <span style={{ width: `${(value / max) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function RadiusScale() {
  return (
    <div className="ds-radius-grid">
      {Object.entries(tokens.primitive.radius).map(([key, value]) => (
        <div key={key} className="ds-radius-card" style={{ borderRadius: `var(--radius-${key})` }}>
          <strong>--radius-{key}</strong>
          <small>{value}px</small>
        </div>
      ))}
    </div>
  );
}

export function StrokeScale() {
  const entries = Object.entries(tokens.primitive.stroke).sort((a, b) => a[1] - b[1]);
  return (
    <div className="ds-scale">
      {entries.map(([key, value]) => (
        <div key={key} className="ds-scale-row">
          <code>--stroke-{key}</code>
          <span>{value}px</span>
          <div className="ds-line" style={{ borderTopWidth: `var(--stroke-${key})` }} />
        </div>
      ))}
    </div>
  );
}
// #endregion

// #region Typography
export function FontTokens() {
  return (
    <div className="ds-table-card">
      <h3>Font family</h3>
      {Object.entries(tokens.primitive.fontFamily).map(([key, value]) => (
        <div key={key} className="ds-kv">
          <code>--font-family-{key}</code>
          <span style={{ fontFamily: `var(--font-family-${key})` }}>{value}</span>
        </div>
      ))}
      <h3>Weight roles</h3>
      {Object.entries(tokens.fontWeightRole).map(([role, weight]) => (
        <div key={role} className="ds-kv">
          <code>--font-weight-{role}</code>
          <span style={{ fontWeight: `var(--font-weight-${role})` }}>
            {title(role)} · {weight}
          </span>
        </div>
      ))}
    </div>
  );
}

export function TypeStyles() {
  const styles = tokens.textStyles as { name: string; role: string; size: number; lineHeight: number; letterSpacing: string }[];
  const groups = [...new Set(styles.map((s) => s.name.split("/")[0]))];
  const text = descriptions as Record<string, string>;
  return (
    <div className="ds-foundation">
      {groups.map((group) => (
        <section key={group}>
          <h3 className="ds-type-group">{group}</h3>
          <div className="ds-table-card">
            {styles
              .filter((s) => s.name.startsWith(`${group}/`))
              .map((s) => (
                <div key={s.name} className="ds-type-row">
                  <div>
                    <strong className={`har-type-${slug(s.name)}`}>{s.name}</strong>
                    <span className={`har-type-${slug(s.name)}`}>Aa Ğğ Şş 0123</span>
                  </div>
                  <div>
                    <small>
                      Weight {title(s.role)} · {s.size}px / {s.lineHeight}px · Letter spacing {s.letterSpacing}
                    </small>
                    <code>.har-type-{slug(s.name)}</code>
                    {text[s.name] ? <p>{text[s.name]}</p> : null}
                  </div>
                </div>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}
// #endregion

// #region Effects
export function EffectTokens() {
  return (
    <div className="ds-effects">
      {Object.entries(tokens.effects).map(([key, value]) => (
        <div key={key} className="ds-effect-card" style={{ boxShadow: `var(--shadow-${key})` }}>
          <strong>--shadow-{key}</strong>
          <code>{value}</code>
        </div>
      ))}
    </div>
  );
}
// #endregion
