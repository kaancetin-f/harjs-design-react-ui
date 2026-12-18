import guidelines from "@/lib/design-guidelines.json";

type Motion = { label: string; value: string; detail?: string };
type Section = { title: string; items?: string[]; text?: string[]; motion?: Motion[] };
type Entry = { figma: string | null; guidelines: Section[] };

const DATA = guidelines as Record<string, Entry>;

export const getDesignEntry = (slug: string): Entry | undefined => DATA[slug];

// cubic-bezier(x1, y1, x2, y2) değerini 200x160'lık grafikte eğriye çevirir.
function curvePath(detail?: string) {
  const match = detail?.match(/cubic-bezier\(([^)]+)\)/);
  if (!match) return null;
  const [x1, y1, x2, y2] = match[1].split(",").map(Number);
  const X = (x: number) => 20 + x * 160;
  const Y = (y: number) => 130 - y * 120;
  return `M20 130C${X(x1)} ${Y(y1)} ${X(x2)} ${Y(y2)} 180 10`;
}

export function DesignGuidelines({ slug }: { slug: string }) {
  const entry = DATA[slug];
  if (!entry?.guidelines.length) return null;

  return (
    <div className="ds-guidelines">
      {entry.guidelines.map((section) => {
        const easing = section.motion?.find((m) => m.detail?.includes("cubic-bezier"));
        const path = curvePath(easing?.detail);
        return (
          <section key={section.title} className={section.motion ? "ds-guideline ds-guideline--motion" : "ds-guideline"}>
            <h2>{section.title}</h2>
            {section.items ? (
              <ul>
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
            {section.text?.map((text) => <p key={text}>{text}</p>)}
            {section.motion ? (
              <div className="ds-motion-card">
                {path ? (
                  <div className="ds-motion-curve">
                    <div className="ds-motion-heading">
                      <span>Easing curve</span>
                      <span>{easing?.value}</span>
                    </div>
                    <svg viewBox="0 0 200 140" role="img" aria-label={`Easing curve ${easing?.detail}`}>
                      <path className="ds-motion-grid" d="M20 10V130H180 M20 70H180 M100 10V130" />
                      <path className="ds-motion-reference" d="M20 130L180 10" />
                      <path className="ds-motion-line" d={path} />
                    </svg>
                  </div>
                ) : null}
                <div className="ds-motion-details">
                  {section.motion.map((m) => (
                    <div key={m.label}>
                      <span>{m.label}</span>
                      <strong>{m.value}</strong>
                      {m.detail ? <code>{m.detail}</code> : null}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
