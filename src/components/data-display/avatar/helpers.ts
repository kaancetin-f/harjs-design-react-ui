/** Addan en fazla iki harflik baş harf üretir: "Caner Şanlı" → "CŞ", "kaan" → "K". */
export const getInitials = (name?: string, locale: string = "tr"): string => {
  if (!name) return "";
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  const letters = words.length === 1 ? [words[0][0]] : [words[0][0], words[words.length - 1][0]];
  return letters.join("").toLocaleUpperCase(locale);
};

/** Avatar Group: görünen avatar sayısı ve taşan kişi sayısı. `max` yoksa hepsi görünür. */
export const splitAvatars = (total: number, max?: number) => {
  if (max == null || max < 1 || total <= max) return { visible: total, overflow: 0 };
  return { visible: max, overflow: total - max };
};

/** Dil anahtarındaki `{0}` yer tutucusunu değerle değiştirir. */
export const formatCount = (template: string, count: number) => template.replace("{0}", String(count));
