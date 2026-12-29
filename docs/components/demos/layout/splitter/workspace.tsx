"use client";

import { Icon, Splitter, Tabs, TreeView } from "@/lib/ui";

type File = { id: string; title: string; subitems?: File[] };

const files: File[] = [
  {
    id: "src",
    title: "src",
    subitems: [
      { id: "app", title: "App.tsx" },
      { id: "index", title: "index.tsx" },
    ],
  },
  { id: "package", title: "package.json" },
];

const code = `export function App() {
  return <h1>Hello</h1>;
}`;

const codeStyle = { margin: 0, padding: 16, fontSize: 13 };

export function SplitterWorkspace() {
  return (
    <Splitter style={{ height: 400 }} config={{ locale: "en" }}>
      <Splitter.Panel config={{ defaultSize: "200px", minSize: "140px", collapsible: true }}>
        <div style={{ padding: 12 }}>
          <TreeView
            size="sm"
            data={files}
            itemKey={(item) => item.id}
            renderItem={(item, { group }) => (
              <>
                <Icon icon={group ? "Folder" : "FileCode"} />
                {item.title}
              </>
            )}
            defaultExpanded
            defaultValue="app"
            config={{ locale: "en" }}
          />
        </div>
      </Splitter.Panel>
      <Splitter.Panel config={{ minSize: 30 }}>
        <Splitter orientation="vertical" variant="borderless" config={{ locale: "en" }}>
          <Splitter.Panel config={{ defaultSize: 65, minSize: 20 }}>
            <pre style={codeStyle}>{code}</pre>
          </Splitter.Panel>
          <Splitter.Panel config={{ minSize: 25, collapsible: true }}>
            <Tabs
              name="splitter-workspace"
              tabs={[
                { title: "Terminal", content: <pre style={codeStyle}>$ npm run dev</pre> },
                { title: "Problems", content: <div style={{ padding: 16 }}>No problems found.</div> },
              ]}
            />
          </Splitter.Panel>
        </Splitter>
      </Splitter.Panel>
    </Splitter>
  );
}
