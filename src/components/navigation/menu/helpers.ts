import type { NavigationMenuProps } from "../../../libs/infrastructure/types";

export const menuKey = (key: string | number) => String(key);

export const findMenuPath = (
  key: string,
  items: NavigationMenuProps[],
  path: string[] = [],
): string[] | null => {
  for (const item of items) {
    const current = menuKey(item.key);
    if (current === key) return path;
    if (item.submenu?.length) {
      const nested = findMenuPath(key, item.submenu, [...path, current]);
      if (nested) return nested;
    }
  }
  return null;
};

export const isUsableSelectedKey = (value: string | null | undefined) =>
  Boolean(value) && value !== "null";
