export function scrollAnchor(source: HTMLElement) {
  const cards = Array.from(source.children) as HTMLElement[];
  const index = cards.findLastIndex((card) => card.offsetTop <= source.scrollTop);
  const card = cards[index];
  const progress = card ? (source.scrollTop - card.offsetTop) / Math.max(1, card.offsetHeight) : 0;
  return { index, progress };
}

export function scrollAnchorTop(target: HTMLElement, { index, progress }: ReturnType<typeof scrollAnchor>) {
  const card = target.children[index] as HTMLElement | undefined;
  const top = card ? card.offsetTop + progress * card.offsetHeight : 0;
  return Math.min(top, target.scrollHeight - target.clientHeight);
}

export function applyScrollAnchor(target: HTMLElement, anchor: ReturnType<typeof scrollAnchor>) {
  target.scrollTop = scrollAnchorTop(target, anchor);
}
