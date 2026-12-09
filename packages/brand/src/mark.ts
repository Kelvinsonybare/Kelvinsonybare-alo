/**
 * The Àlọ́ mark: a full moon with an open book read against it, and the dot
 * from the ọ in Àlọ́ beneath. Geometry from the brand guidelines (units of the
 * 100 × 104 viewBox): moon r 38 at (50, 43); book spans 62 units; dot r 6 at (50, 96).
 */
export const markViewBox = { width: 100, height: 104 } as const;

export const markGeometry = {
  moon: { cx: 50, cy: 43, r: 38 },
  book: "M50 58 C42 51.5 30 51 19 54.5 L19 73 C30 69.5 42 70 50 76.5 C58 70 70 69.5 81 73 L81 54.5 C70 51 58 51.5 50 58 Z",
  spine: { x: 50, y1: 58, y2: 76.5, width: 2.4 },
  dot: { cx: 50, cy: 96, r: 6 },
} as const;

/** The mark as an SVG string. `cut` is the colour of the ground it sits on. */
export function markSvg(moon: string, cut: string, withDot = true): string {
  const g = markGeometry;
  const h = withDot ? 104 : 86;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 ${h}" role="img" aria-label="Àlọ́">` +
    `<circle cx="${g.moon.cx}" cy="${g.moon.cy}" r="${g.moon.r}" fill="${moon}"/>` +
    `<path d="${g.book}" fill="${cut}"/>` +
    `<path d="M${g.spine.x} ${g.spine.y1} V${g.spine.y2}" stroke="${moon}" stroke-width="${g.spine.width}"/>` +
    (withDot ? `<circle cx="${g.dot.cx}" cy="${g.dot.cy}" r="${g.dot.r}" fill="${moon}"/>` : "") +
    `</svg>`;
}
