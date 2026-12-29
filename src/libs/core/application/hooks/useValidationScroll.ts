"use client";

import { RefObject, useEffect } from "react";
import { IValidationProps } from "../../../infrastructure/types/IGlobalProps";

// Aynı gönderimde hata alan alanlar burada toplanır; yalnızca sayfadaki ilk alana kaydırılır.
const PENDING = new Set<Element>();

const isBefore = (first: Element, second: Element) =>
  Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING);

const scrollToFirst = () => {
  const [first, ...rest] = Array.from(PENDING).filter((element) => element.isConnected);
  PENDING.clear();
  if (!first) return;

  const target = rest.reduce((top, element) => (isBefore(element, top) ? element : top), first);
  const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: isReduced ? "auto" : "smooth", block: "center" });
};

/** `validation.scrollTo` açıkken alan hata aldığında sayfayı o alana kaydırır. */
const useValidationScroll = <T extends Element>(
  _target: RefObject<T | null>,
  validation: IValidationProps["validation"],
) => {
  // variables
  const isActive = Boolean(validation?.scrollTo && validation.text);

  // useEffects
  // Hata metni belirdiğinde çalışır; metin değişirse yeniden kaydırmaz
  useEffect(() => {
    const element = _target.current;
    if (!isActive || !element) return;

    if (PENDING.size === 0) requestAnimationFrame(scrollToFirst);
    PENDING.add(element);

    return () => {
      PENDING.delete(element);
    };
    // _target bir ref'tir, kimliği değişmez
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive]);
};

export default useValidationScroll;
