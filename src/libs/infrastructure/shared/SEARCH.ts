/** Büyük/küçük harf ve Türkçe i/ı farkını yok sayar: "istanbul" ile "İSTANBUL" eşleşir. */
export const normalizeText = (text: string, locale?: string): string =>
  text.toLocaleLowerCase(locale).replace(/\u0307/g, "").replace(/ı/g, "i");

/** `searchText` verilmediğinde öğenin düz metin ve sayı alanları aranır; anahtar ve alt öğeler aranmaz. */
export const getDefaultSearchText = <T extends object>(item: T, key: string | number): string =>
  Object.values(item)
    .filter((value) => (typeof value === "string" || typeof value === "number") && value !== key)
    .join(" ");
