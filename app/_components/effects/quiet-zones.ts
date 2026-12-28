const CELL = 12;
/** Fully clear this close to words and cards, then fade back in. */
const PADDING = 8;
const FEATHER = 30;
/** Extra rows above and below the screen, so scrolling never runs off the map. */
const MARGIN = 144;

// The photo ring is left out: its photos cover the sky by themselves, and the
// ones behind the viewer are invisible but enormous.
const CARDS = "main article, main figure:not(#photos *), main section section, main button, #contact a, #skills li, #certifications li";

/**
 * A coarse map of where the page has words or cards. Background effects ask it
 * how visible they may be at a point, so nothing drifts behind the text.
 */
export function createQuietZones() {
  let columns = 0;
  let rows = 0;
  let map = new Float32Array(0);
  let builtAt = -Infinity;
  let builtScroll = 0;

  const addZone = (rect: DOMRect) => {
    if (rect.width < 2 || rect.height < 2) return;
    const reach = PADDING + FEATHER;
    const top = rect.top + MARGIN;
    const bottom = rect.bottom + MARGIN;
    const c0 = Math.max(0, Math.floor((rect.left - reach) / CELL));
    const c1 = Math.min(columns - 1, Math.ceil((rect.right + reach) / CELL));
    const r0 = Math.max(0, Math.floor((top - reach) / CELL));
    const r1 = Math.min(rows - 1, Math.ceil((bottom + reach) / CELL));
    for (let r = r0; r <= r1; r += 1) {
      const y = r * CELL;
      const dy = Math.max(top - y, 0, y - bottom);
      for (let c = c0; c <= c1; c += 1) {
        const x = c * CELL;
        const dx = Math.max(rect.left - x, 0, x - rect.right);
        const clear = Math.min(1, Math.max(0, (Math.hypot(dx, dy) - PADDING) / FEATHER));
        const i = r * columns + c;
        if (clear < map[i]) map[i] = clear;
      }
    }
  };

  /** Redraw the map a few times a second, and sooner while scrolling. */
  const refresh = () => {
    const now = performance.now();
    if (now - builtAt < 300 && Math.abs(window.scrollY - builtScroll) < 60) return;
    builtAt = now;
    builtScroll = window.scrollY;
    columns = Math.ceil(window.innerWidth / CELL) + 2;
    rows = Math.ceil((window.innerHeight + MARGIN * 2) / CELL) + 2;
    if (map.length !== columns * rows) map = new Float32Array(columns * rows);
    map.fill(1);

    const near = (rect: DOMRect) => rect.bottom > -MARGIN && rect.top < window.innerHeight + MARGIN;
    for (const card of document.querySelectorAll(CARDS)) {
      const rect = card.getBoundingClientRect();
      if (near(rect)) addZone(rect);
    }
    const range = document.createRange();
    const main = document.querySelector("main");
    if (!main) return;
    // Every piece of text, down to the smallest label.
    const texts = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
    while (texts.nextNode()) {
      const parent = texts.currentNode.parentElement;
      if (!parent || !texts.currentNode.nodeValue?.trim()) continue;
      const box = parent.getBoundingClientRect();
      // Skips text that is only there for screen readers.
      if (box.width < 2 || !near(box) || parent.closest("article, #photos figure")) continue;
      // Line by line, so the empty space beside a short line keeps its snow.
      range.selectNodeContents(texts.currentNode);
      for (const line of range.getClientRects()) addZone(line);
    }
  };

  /** 0 = on top of words or a card, 1 = open sky. */
  const clearAt = (x: number, y: number) => {
    const c = Math.round(x / CELL);
    const r = Math.round((y + window.scrollY - builtScroll + MARGIN) / CELL);
    if (c < 0 || r < 0 || c >= columns || r >= rows) return 1;
    return map[r * columns + c];
  };

  return { refresh, clearAt };
}

/** True on the words themselves, but not on the empty space beside them. */
export function isOnWords(target: Element, x: number, y: number) {
  const range = document.createRange();
  for (const node of target.childNodes) {
    // Only its own words; anything inside it would have been the target itself.
    if (node.nodeType !== Node.TEXT_NODE || !node.nodeValue?.trim()) continue;
    range.selectNodeContents(node);
    for (const line of range.getClientRects()) {
      if (x > line.left - 6 && x < line.right + 6 && y > line.top - 4 && y < line.bottom + 4) return true;
    }
  }
  return false;
}
