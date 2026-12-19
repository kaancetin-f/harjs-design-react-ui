/** Menü içinde klavye ile gezinmede bir sonraki odak sırasını verir (Caner: ok tuşları, Home/End). */
export const nextMenuIndex = (current: number, length: number, key: string): number | null => {
  if (length <= 0) return null;

  switch (key) {
    case "ArrowDown":
      return current < 0 ? 0 : (current + 1) % length;
    case "ArrowUp":
      return current < 0 ? length - 1 : (current - 1 + length) % length;
    case "Home":
      return 0;
    case "End":
      return length - 1;
    default:
      return null;
  }
};

/** Açılır menünün tetikleyiciye göre konumu: ekranın alt yarısında yukarı, sağ yarısında sağa hizalı açılır. */
export const menuPosition = (
  trigger: { top: number; bottom: number; left: number; right: number },
  menu: { width: number; height: number },
  viewport: { width: number; height: number },
  gap: number,
) => ({
  top: trigger.top > viewport.height / 2 ? trigger.top - menu.height - gap : trigger.bottom + gap,
  left: trigger.left > viewport.width / 2 ? trigger.right - menu.width : trigger.left,
});
