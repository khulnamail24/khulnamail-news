export function dedupeByHref<T extends { href: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = (() => {
      try {
        return decodeURIComponent(item.href);
      } catch {
        return item.href;
      }
    })();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
