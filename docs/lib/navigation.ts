export type NavItem =
  | { type: "link"; title: string; href: string }
  | { type: "group"; title: string; items: { title: string; href: string }[] };

function componentLinks(
  group: string,
  items: { title: string; slug: string }[],
): NavItem {
  return {
    type: "group",
    title: group,
    items: items.map((item) => ({
      title: item.title,
      href: `/docs/components/${item.slug}`,
    })),
  };
}

export const navigation: NavItem[] = [
  { type: "link", title: "Getting Started", href: "/docs" },
  {
    type: "group",
    title: "Foundations",
    items: [
      { title: "Colors", href: "/docs/foundations/colors" },
      { title: "Spacing & Geometry", href: "/docs/foundations/spacing" },
      { title: "Typography", href: "/docs/foundations/typography" },
      { title: "Effects", href: "/docs/foundations/effects" },
      { title: "Icons", href: "/docs/foundations/icons" },
    ],
  },
  componentLinks("Form", [
    { title: "Button", slug: "form/button" },
    { title: "Checkbox", slug: "form/checkbox" },
    { title: "Date Picker", slug: "form/date-picker" },
    { title: "Input", slug: "form/input" },
    { title: "Radio", slug: "form/radio" },
    { title: "Rating", slug: "form/rating" },
    { title: "Search Field", slug: "form/search-field" },
    { title: "Segmented Control", slug: "form/segmented-control" },
    { title: "Select", slug: "form/select" },
    { title: "Slider", slug: "form/slider" },
    { title: "Switch", slug: "form/switch" },
    { title: "Text Editor", slug: "form/text-editor" },
    { title: "Upload", slug: "form/upload" },
  ]),
  componentLinks("Data Display", [
    { title: "Accordion", slug: "data-display/accordion" },
    { title: "Avatar", slug: "data-display/avatar" },
    { title: "Badge", slug: "data-display/badge" },
    { title: "Calendar", slug: "data-display/calendar" },
    { title: "Card", slug: "data-display/card" },
    { title: "Chip", slug: "data-display/chip" },
    { title: "Diagram", slug: "data-display/diagram" },
    { title: "Divider", slug: "data-display/divider" },
    { title: "DnD", slug: "data-display/dnd" },
    { title: "Empty State", slug: "data-display/empty-state" },
    { title: "Kanban Board", slug: "data-display/kanban-board" },
    { title: "Paper", slug: "data-display/paper" },
    { title: "Table", slug: "data-display/table" },
    { title: "Tabs", slug: "data-display/tabs" },
    { title: "Timeline", slug: "data-display/timeline" },
    { title: "Tour", slug: "data-display/tour" },
    { title: "Transfer List", slug: "data-display/transfer-list" },
    { title: "Tree View", slug: "data-display/tree-view" },
    { title: "Typography", slug: "data-display/typography" },
  ]),
  componentLinks("Feedback", [
    { title: "Alert", slug: "feedback/alert" },
    { title: "Drawer", slug: "feedback/drawer" },
    { title: "Loading", slug: "feedback/loading" },
    { title: "Modal", slug: "feedback/modal" },
    { title: "Notification", slug: "feedback/notification" },
    { title: "Popover", slug: "feedback/popover" },
    { title: "Popup Confirm", slug: "feedback/popup-confirm" },
    { title: "Progress", slug: "feedback/progress" },
    { title: "Skeleton", slug: "feedback/skeleton" },
    { title: "Spinner", slug: "feedback/spinner" },
    { title: "Toggle Tip", slug: "feedback/toggle-tip" },
    { title: "Tooltip", slug: "feedback/tooltip" },
  ]),
  componentLinks("Navigation", [
    { title: "Breadcrumb", slug: "navigation/breadcrumb" },
    { title: "Menu", slug: "navigation/menu" },
    { title: "Pagination", slug: "navigation/pagination" },
    { title: "Steps", slug: "navigation/steps" },
    { title: "Wizard", slug: "navigation/wizard" },
  ]),
  componentLinks("Layout", [
    { title: "Grid System", slug: "layout/grid-system" },
    { title: "Layout", slug: "layout/layout" },
    { title: "Splitter", slug: "layout/splitter" },
  ]),
  componentLinks("Charts", [
    { title: "Gantt", slug: "charts/gantt" },
    { title: "Pie", slug: "charts/pie" },
  ]),
];

const CATEGORY_LABELS: Record<string, string> = {
  form: "Form",
  "data-display": "Data Display",
  feedback: "Feedback",
  navigation: "Navigation",
  charts: "Charts",
  layout: "Layout",
};

export function getDocCategory(href: string): string | null {
  if (href.startsWith("/docs/foundations/")) return "Foundations";
  const match = href.match(/^\/docs\/components\/([^/]+)/);
  if (!match) return null;
  return CATEGORY_LABELS[match[1]] ?? match[1];
}
