"use client";

import { useTranslation as useBaseTranslation } from "@harjs/translation";
import { resolveLanguage } from "../../../infrastructure/shared/LANGUAGE";

type Translations = Parameters<typeof useBaseTranslation>[1];

/** `@harjs/translation` tanımadığı dilde hata verir; dil önce metni olan bir dile çevrilir. */
const useTranslation = <TBaseLocale>(language: string | undefined, translations: NonNullable<Translations>) =>
  useBaseTranslation<TBaseLocale>(resolveLanguage(language, Object.keys(translations)), translations);

export default useTranslation;
