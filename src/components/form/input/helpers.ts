// `upperCase` dönüşümü: Türkçe harfleri ASCII büyük harf karşılığına çevirir.
export const convertToUpperCase = (str: string) => {
  return str
    .replace(/ş/g, "S")
    .replace(/Ş/g, "S")
    .replace(/ı/g, "I")
    .replace(/I/g, "I")
    .replace(/ç/g, "C")
    .replace(/Ç/g, "C")
    .replace(/ğ/g, "G")
    .replace(/Ğ/g, "G")
    .replace(/ö/g, "O")
    .replace(/Ö/g, "O")
    .replace(/ü/g, "U")
    .replace(/Ü/g, "U")
    .replace(/[a-z]/g, (match) => match.toUpperCase());
};
