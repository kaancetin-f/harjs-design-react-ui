import { SessionStorage } from "../../../libs/infrastructure/shared/Enums";
import { isUsableSelectedKey } from "./helpers";

export const readSessionItem = (key: string): string | null => {
  try {
    if (typeof window === "undefined") return null;
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
};

export const writeSessionItem = (key: string, value: string) => {
  try {
    if (typeof window === "undefined") return;
    window.sessionStorage.setItem(key, value);
  } catch {
    /* private mode / blocked storage */
  }
};

export const readMenuLocked = (): boolean => {
  const raw = readSessionItem(SessionStorage.MenuIsLocked);
  if (raw == null) return true;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed === "boolean") return parsed;
  } catch {
    /* Sider writes String(true|false); other values fall through */
  }
  return raw === "true";
};

export const readSelectedMenuKey = (): string | null => {
  const stored = readSessionItem(SessionStorage.SelectedMenuItem);
  return isUsableSelectedKey(stored) ? stored : null;
};
