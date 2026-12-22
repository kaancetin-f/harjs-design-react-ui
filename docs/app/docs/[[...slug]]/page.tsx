import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { DocsShell } from "@/components/shell";
import { Playground } from "@/components/ds/playground";
import { DesignGuidelines, getDesignEntry } from "@/components/ds/guidelines";
import { PLAYGROUND_SLUGS } from "@/lib/playground-slugs";
import { mdxComponents } from "@/components/mdx";
import {
  extractToc,
  getDocBySlug,
  getDocCategory,
  getDocSlugs,
} from "@/lib/docs";
import { remarkExampleDemoName } from "@/lib/remark-example-demo";
import { rehypeHeadingIds } from "@/lib/slug";

type PageProps = {
  params: Promise<{ slug?: string[] }>;
};

export function generateStaticParams() {
  return getDocSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug = [] } = await params;
  try {
    const { meta } = getDocBySlug(slug);
    return {
      title: meta.title,
      description: meta.description,
    };
  } catch {
    return {};
  }
}

export default async function DocsPage({ params }: PageProps) {
  const { slug = [] } = await params;
  let doc: ReturnType<typeof getDocBySlug>;

  try {
    doc = getDocBySlug(slug);
  } catch {
    notFound();
  }

  // TOC ids must match rehypeHeadingIds so in-page links land on the heading.
  const toc = extractToc(doc.content);
  const href = doc.meta.href;
  const componentSlug = href.replace(/^\/docs\/components\//, "");
  const design = href.startsWith("/docs/components/") ? getDesignEntry(componentSlug) : undefined;
  const isComponent = href.startsWith("/docs/components/");
  const hasPlayground = isComponent && (PLAYGROUND_SLUGS as readonly string[]).includes(componentSlug);

  // Tüm bileşen sayfaları aynı sırayla başlar: önizleme (Playground ya da Usage örneği),
  // ardından When to use ve diğer yönergeler, sonra Import ve geri kalan bölümler.
  const sections = isComponent ? orderComponentSections(doc.content) : { head: doc.content, tail: "" };
  const renderMdx = (source: string) => (
    <MDXRemote
      source={source}
      components={mdxComponents}
      options={{
        mdxOptions: {
          remarkPlugins: [remarkGfm, remarkExampleDemoName],
          rehypePlugins: [rehypeHeadingIds],
        },
      }}
    />
  );

  return (
    <DocsShell currentPath={href} toc={toc} figma={design?.figma ?? undefined}>
      <header className="doc-header">
        <div className="doc-kicker">
          {getDocCategory(href) ?? "Documentation"}
        </div>
        <h1 className="doc-title">{doc.meta.title}</h1>
        {doc.meta.description ? (
          <p className="doc-desc">{doc.meta.description}</p>
        ) : null}
      </header>

      {hasPlayground ? <Playground slug={componentSlug} /> : null}

      <div className="prose">{renderMdx(sections.head)}</div>

      {isComponent ? <DesignGuidelines slug={componentSlug} /> : null}

      {sections.tail ? <div className="prose">{renderMdx(sections.tail)}</div> : null}
    </DocsShell>
  );
}

/** MDX'i "## " başlıklarından böler: giriş + Usage (+ When to use) önde, Import ve diğer bölümler yönergelerden sonra. */
function orderComponentSections(content: string): { head: string; tail: string } {
  const starts = [...content.matchAll(/^## .*$/gm)].map((match) => match.index ?? 0);
  if (starts.length === 0) return { head: content, tail: "" };

  const preamble = content.slice(0, starts[0]);
  const blocks = starts.map((start, index) => content.slice(start, starts[index + 1] ?? content.length));
  const isUsage = (block: string) => /^## Usage\b/.test(block);
  // Sayfanın kendi "When to use" bölümü de yönergeler gibi örnekten hemen sonra gelir
  const isGuidance = (block: string) => /^## When (not )?to use\b/.test(block);
  const usage = blocks.filter(isUsage);
  const guidance = blocks.filter(isGuidance);
  const rest = blocks.filter((block) => !isUsage(block) && !isGuidance(block));

  return { head: preamble + usage.join("") + guidance.join(""), tail: rest.join("") };
}
