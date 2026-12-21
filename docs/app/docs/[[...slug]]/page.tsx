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

  // Playground'u olmayan sayfalarda önce Usage örneği görünür; When to use ve diğer yönergeler ondan sonra gelir.
  const usageAt = doc.content.search(/^## Usage\b/m);
  const nextAt = usageAt === -1 ? -1 : doc.content.slice(usageAt + 1).search(/^## /m);
  const splitAt = isComponent && !hasPlayground && nextAt !== -1 ? usageAt + 1 + nextAt : -1;
  const sections = splitAt === -1 ? [doc.content] : [doc.content.slice(0, splitAt), doc.content.slice(splitAt)];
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

      {hasPlayground ? (
        <>
          <Playground slug={componentSlug} />
          <DesignGuidelines slug={componentSlug} />
        </>
      ) : null}

      <div className="prose">{renderMdx(sections[0])}</div>

      {isComponent && !hasPlayground ? <DesignGuidelines slug={componentSlug} /> : null}

      {sections[1] ? <div className="prose">{renderMdx(sections[1])}</div> : null}
    </DocsShell>
  );
}
