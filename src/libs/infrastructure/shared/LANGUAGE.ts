const FALLBACK_LANGUAGE = "tr";

/** "en-US" gibi bölgeli kodlar dil koduna, metni olmayan diller Türkçeye düşer. */
export const resolveLanguage = (language: string | undefined, languages: string[]): string => {
  const code = language ?? FALLBACK_LANGUAGE;

  return [code, code.split("-")[0]].find((candidate) => languages.includes(candidate)) ?? FALLBACK_LANGUAGE;
};
