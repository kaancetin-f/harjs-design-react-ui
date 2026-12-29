"use client";

import { TreeView } from "@/lib/ui";

type Place = { id: string; title: string; capital?: string; subitems?: Place[] };

const continents: Place[] = [
  {
    id: "europe",
    title: "Europe",
    subitems: [
      { id: "fr", title: "France", capital: "Paris" },
      { id: "it", title: "Italy", capital: "Rome" },
      { id: "pt", title: "Portugal", capital: "Lisbon" },
    ],
  },
  {
    id: "asia",
    title: "Asia",
    subitems: [
      { id: "jp", title: "Japan", capital: "Tokyo" },
      { id: "kr", title: "South Korea", capital: "Seoul" },
    ],
  },
  { id: "africa", title: "Africa", subitems: [{ id: "ke", title: "Kenya", capital: "Nairobi" }] },
];

export function TreeViewSearch() {
  return (
    <TreeView
      data={continents}
      itemKey={(item) => item.id}
      renderItem={(item) => (
        <>
          {item.title}
          {item.capital ? <span style={{ color: "var(--color-text-secondary)" }}>{item.capital}</span> : null}
        </>
      )}
      searchText={(item) => `${item.title} ${item.capital ?? ""}`}
      config={{ search: true, texts: { search: "Country or capital…" }, locale: "en" }}
    />
  );
}
