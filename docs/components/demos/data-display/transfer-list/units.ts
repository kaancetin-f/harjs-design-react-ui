export type Unit = { id: string; title: string; note?: string; subitems?: Unit[] };

const city = (id: string, title: string, count: number, unit: string): Unit => ({
  id,
  title,
  subitems: Array.from({ length: count }, (_, index) => ({
    id: `${id}-${index + 1}`,
    title: `${title} ${unit} ${index + 1}`,
  })),
});

export const branches: Unit[] = [
  city("ankara", "Ankara", 26, "Branch"),
  city("diyarbakir", "Diyarbakır", 6, "Branch"),
  city("izmir", "İzmir", 3, "Branch"),
  city("istanbul", "İstanbul", 21, "Branch"),
  city("erzurum", "Erzurum", 8, "Branch"),
];

export const birimler: Unit[] = [
  city("ankara", "Ankara", 26, "Birimi"),
  city("diyarbakir", "Diyarbakır", 6, "Birimi"),
  city("izmir", "İzmir", 3, "Birimi"),
  city("istanbul", "İstanbul", 21, "Birimi"),
  city("erzurum", "Erzurum", 8, "Birimi"),
];

export const permissions: Unit[] = [
  { id: "read", title: "Read", note: "View records" },
  { id: "write", title: "Write", note: "Create and edit records" },
  { id: "export", title: "Export", note: "Download reports" },
  { id: "delete", title: "Delete", note: "Remove records" },
  { id: "owner", title: "Owner", note: "Reserved for administrators" },
];
