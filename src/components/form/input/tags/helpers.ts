import type { InputTagRejection } from "../../../../libs/infrastructure/types";

export interface ITagRules {
  max?: number;
  overflow?: boolean;
  duplicates?: boolean;
  maxLength?: number;
  sanitize?: (value: string) => string;
  validate?: (value: string, tags: string[]) => boolean;
}

export interface IAddResult {
  tags: string[];
  added: string[];
  rejected: InputTagRejection[];
}

const LINE_BREAK = "\n";

const defaultSanitize = (value: string) => value.trim();

// Metni ayırıcıya ve satır sonlarına göre böler; hiçbiri yoksa tek elemanlı dizi döner.
export const splitTags = (text: string, delimiter: string | RegExp): string[] => {
  let normalized = text;

  if (typeof delimiter === "string") {
    if (delimiter.length > 0) normalized = text.split(delimiter).join(LINE_BREAK);
  } else {
    // split(RegExp) yakalama gruplarını da sonuca katar; önce satır sonuna çevirmek bunu önler.
    const flags = delimiter.flags.includes("g") ? delimiter.flags : `${delimiter.flags}g`;
    normalized = text.replace(new RegExp(delimiter.source, flags), LINE_BREAK);
  }

  return normalized.split(/\r\n|\r|\n/);
};

// Ekleme ve düzenlemenin ortak kuralları: tekrar, uzunluk ve kullanıcının doğrulaması.
const findRejection = (value: string, others: string[], rules: ITagRules): InputTagRejection | undefined => {
  if (!rules.duplicates && others.includes(value)) return { value, reason: "duplicate" };
  if (rules.maxLength !== undefined && value.length > rules.maxLength) return { value, reason: "invalid" };
  if (rules.validate && !rules.validate(value, others)) return { value, reason: "invalid" };

  return undefined;
};

// Adayları sırayla ekler. Boş adaylar sessizce atlanır; kural dışı kalanlar nedeniyle birlikte döner.
export const addTags = (tags: string[], candidates: string[], rules: ITagRules = {}): IAddResult => {
  const next = [...tags];
  const added: string[] = [];
  const rejected: InputTagRejection[] = [];

  candidates.forEach((candidate) => {
    const value = (rules.sanitize ?? defaultSanitize)(candidate);
    if (!value) return;

    const isFull = rules.max !== undefined && !rules.overflow && next.length >= rules.max;
    const rejection: InputTagRejection | undefined = isFull
      ? { value, reason: "max" }
      : findRejection(value, next, rules);

    if (rejection) {
      rejected.push(rejection);
      return;
    }

    next.push(value);
    added.push(value);
  });

  return { tags: added.length > 0 ? next : tags, added, rejected };
};

export const removeTag = (tags: string[], index: number): string[] => tags.filter((_, i) => i !== index);

// Etiketi yerinde değiştirir. Boş değer etiketi siler; değişmeyen değer aynı diziyi döner.
export const updateTag = (
  tags: string[],
  index: number,
  candidate: string,
  rules: ITagRules = {},
): { tags: string[]; rejection?: InputTagRejection } => {
  if (index < 0 || index >= tags.length) return { tags };

  const value = (rules.sanitize ?? defaultSanitize)(candidate);
  if (!value) return { tags: removeTag(tags, index) };
  if (value === tags[index]) return { tags };

  const rejection = findRejection(value, removeTag(tags, index), rules);
  if (rejection) return { tags, rejection };

  return { tags: tags.map((tag, i) => (i === index ? value : tag)) };
};

// Ok, Home ve End tuşlarının vurguyu götüreceği yer. undefined: tuş vurguyu ilgilendirmez, null: metne dönülür.
export const moveHighlight = (key: string, current: number | null, count: number): number | null | undefined => {
  if (count === 0) return undefined;
  if (key === "ArrowLeft") return current === null ? count - 1 : Math.max(0, current - 1);
  if (current === null) return undefined;
  if (key === "ArrowRight") return current >= count - 1 ? null : current + 1;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;

  return undefined;
};

// Silmeden sonra vurgulanacak etiket: Backspace öncekine, Delete sonrakine geçer.
export const highlightAfterRemoval = (key: "Backspace" | "Delete", index: number, remaining: number): number | null => {
  if (remaining === 0) return null;
  if (key === "Backspace") return Math.max(0, index - 1);

  return Math.min(index, remaining - 1);
};

// Tekrar eden etiketlere izin verildiğinde de benzersiz kalan React anahtarları.
export const getTagKeys = (tags: string[]): string[] => {
  const seen = new Map<string, number>();

  return tags.map((tag) => {
    const occurrence = seen.get(tag) ?? 0;
    seen.set(tag, occurrence + 1);
    return `${occurrence}-${tag}`;
  });
};
