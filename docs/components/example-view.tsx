"use client";

import {
  Component,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { highlightDocument } from "@/lib/highlight";
import { compileLiveDemo } from "@/lib/live-demo";
import { Segmented } from "@/components/ds/segmented";
import { XrayInspector } from "@/components/ds/xray";
import { useDocsLayout } from "@/components/shell";
import {
  CodeIcon,
  EyeIcon,
  FigmaIcon,
  MoonIcon,
  ResetIcon,
  SlidersIcon,
  SunIcon,
  XrayIcon,
} from "@/components/ds/icons";

export function ExampleView({
  children,
  code,
  name,
  lang = "tsx",
  label = "Component preview",
  onReset,
  hasOptions = false,
}: {
  children: ReactNode;
  code: string;
  name?: string;
  lang?: string;
  label?: string;
  onReset?: () => void;
  hasOptions?: boolean;
}) {
  const initial = code.trim();

  // refs
  const _preview = useRef<HTMLDivElement>(null);

  // states
  const [view, setView] = useState<"preview" | "code">("preview");
  const [previewTheme, setPreviewTheme] = useState<"light" | "dark">("light");
  const [xray, setXray] = useState(false);
  const [instance, setInstance] = useState(0);
  const [source, setSourceState] = useState(initial);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [Preview, setPreview] = useState<ComponentType | null>(null);

  // hooks
  const { optionsOpen, setOptionsOpen, figma } = useDocsLayout();

  // variables
  const open = view === "code";
  const setSource = setSourceState;

  // methods
  function reset() {
    setSourceState(initial);
    setInstance((value) => value + 1);
    setXray(false);
    onReset?.();
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(source);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard izni yoksa sessizce geç */
    }
  }

  // useEffects
  // Site teması önizleme temasını belirler; kullanıcı sonra önizlemede ayrıca değiştirebilir.
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setPreviewTheme(root.dataset.theme === "dark" ? "dark" : "light");
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setSource(initial);
    setPreview(null);
    setError(null);
  }, [initial]);

  useEffect(() => {
    // Kaynak dosyayla aynıysa derleme yok; MDX'deki hazır preview kalsın.
    if (source === initial) {
      setPreview(null);
      setError(null);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(() => {
      compileLiveDemo(source, name)
        .then((NextPreview) => {
          if (cancelled) return;
          setPreview(() => NextPreview);
          setError(null);
        })
        .catch((caught: unknown) => {
          if (cancelled) return;
          setError(caught instanceof Error ? caught.message : "Could not compile this example.");
        });
    }, 140);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [source, initial, name]);

  return (
    <div className="example ds-example" data-open={open}>
      <div className="ds-toolbar">
        <Segmented<"preview" | "code">
          role="tablist"
          className="ds-segmented--view"
          ariaLabel="Preview format"
          value={view}
          onChange={setView}
          options={[
            { value: "preview", label: "Preview", icon: <EyeIcon />, showLabel: true },
            { value: "code", label: "Code", icon: <CodeIcon />, showLabel: true },
          ]}
        />
        <div className="ds-controls">
          <Segmented<"light" | "dark">
            className="ds-segmented--theme"
            ariaLabel="Preview theme"
            value={previewTheme}
            onChange={setPreviewTheme}
            options={[
              { value: "light", label: "Light preview", icon: <SunIcon /> },
              { value: "dark", label: "Dark preview", icon: <MoonIcon /> },
            ]}
          />
          <span className="ds-separator" />
          <button type="button" className="ds-icon-button" aria-label="Reset" title="Reset" onClick={reset}>
            <ResetIcon />
          </button>
          <button
            type="button"
            className="ds-icon-button"
            aria-label="X-ray"
            title="X-ray"
            aria-pressed={xray}
            disabled={view !== "preview"}
            onClick={() => setXray((value) => !value)}
          >
            <XrayIcon />
          </button>
          {figma ? (
            <>
              <span className="ds-separator" />
              <a className="ds-icon-button" href={figma} target="_blank" rel="noreferrer" aria-label="Open in Figma" title="Open in Figma">
                <FigmaIcon />
              </a>
            </>
          ) : null}
          {hasOptions ? (
            <>
              <span className="ds-separator" />
              <button
                type="button"
                className="ds-icon-button"
                aria-label="Component options"
                title="Component options"
                aria-expanded={optionsOpen}
                aria-controls="ds-options"
                onClick={() => setOptionsOpen(!optionsOpen)}
              >
                <SlidersIcon />
              </button>
            </>
          ) : null}
        </div>
      </div>

      <section
        className="ds-preview"
        data-theme={previewTheme}
        data-view={view}
        aria-label={label}
      >
        <div ref={_preview} className="preview" hidden={view !== "preview"} data-xray={xray}>
          <PreviewBoundary resetKey={source} key={instance}>
            {Preview ? <Preview /> : children}
          </PreviewBoundary>
          {error ? <div className="example-live-error">{error}</div> : null}
        </div>

        {view === "code" ? (
          <div className="example-code-panel">
            <div className="example-code-header">
              <span className="example-lang">{lang}</span>
              <button
                type="button"
                className="example-copy"
                onClick={copy}
                aria-label={copied ? "Copied" : "Copy code"}
              >
                {copied ? (
                  <>
                    <CheckIcon />
                    Copied
                  </>
                ) : (
                  <>
                    <CopyIcon />
                    Copy
                  </>
                )}
              </button>
            </div>
            <LiveEditor value={source} lang={lang} onChange={setSource} />
          </div>
        ) : null}
      </section>
      {xray && view === "preview" && _preview.current ? (
        <XrayInspector target={_preview.current} onClose={() => setXray(false)} />
      ) : null}
    </div>
  );
}

ExampleView.displayName = "ExampleView";

function LiveEditor({
  value,
  lang,
  onChange,
}: {
  value: string;
  lang: string;
  onChange: (next: string) => void;
}) {
  // refs
  const _highlight = useRef<HTMLDivElement>(null);
  const _textarea = useRef<HTMLTextAreaElement>(null);

  // variables
  const html = highlightDocument(value, lang);

  // methods
  function syncScroll() {
    const textarea = _textarea.current;
    const highlight = _highlight.current;
    if (!textarea || !highlight) return;
    highlight.scrollTop = textarea.scrollTop;
    highlight.scrollLeft = textarea.scrollLeft;
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Tab") return;

    event.preventDefault();
    const textarea = event.currentTarget;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    onChange(`${value.slice(0, start)}  ${value.slice(end)}`);

    window.requestAnimationFrame(() => {
      textarea.selectionStart = textarea.selectionEnd = start + 2;
    });
  }

  return (
    <div className="example-editor">
      <div ref={_highlight} className="example-editor-highlight" aria-hidden>
        <div dangerouslySetInnerHTML={{ __html: html }} />
      </div>
      <textarea
        ref={_textarea}
        className="example-editor-input"
        value={value}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        aria-label="Example code"
        onChange={(event) => onChange(event.target.value)}
        onScroll={syncScroll}
        onKeyDown={onKeyDown}
      />
    </div>
  );
}

LiveEditor.displayName = "LiveEditor";

class PreviewBoundary extends Component<{ children: ReactNode; resetKey: string }, { error: string | null }> {
  state = { error: null as string | null };

  static getDerivedStateFromError(error: Error) {
    return { error: error.message };
  }

  componentDidUpdate(prevProps: { resetKey: string }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null });
    }
  }

  render() {
    if (this.state.error) {
      return <div className="example-live-error">{this.state.error}</div>;
    }

    return this.props.children;
  }
}



function CopyIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
      <rect
        x="5.5"
        y="5.5"
        width="8"
        height="8"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M3.5 8.5 6.5 11.5 12.5 4.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
