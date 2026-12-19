/** Bir başlığa tıklanınca açık anahtar listesini döndürür; tekli modda yalnız bir öğe açık kalır. */
export const toggleKey = (open: string[], key: string, multiple: boolean): string[] => {
  if (open.includes(key)) return open.filter((item) => item !== key);
  return multiple ? [...open, key] : [key];
};
