// Canlı Component Options örneği olan bileşen sayfaları. Sunucu bileşeni sayfa sırasını buna göre kurar;
// components/ds/playgrounds.tsx aynı anahtarlarla tanımlanır (tip kontrolüyle eşleşir).
export const PLAYGROUND_SLUGS = [
  "form/button",
  "form/input",
  "form/select",
  "form/checkbox",
  "form/radio",
  "form/switch",
  "feedback/alert",
  "feedback/progress",
  "feedback/spinner",
  "data-display/chip",
  "data-display/badge",
  "data-display/tabs",
] as const;

export type PlaygroundSlug = (typeof PLAYGROUND_SLUGS)[number];
