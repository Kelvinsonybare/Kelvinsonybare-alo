/**
 * Àlọ́ line icons: 24 × 24 grid, 1.8 stroke, round caps and joins.
 * Only play and pause are filled. Inner SVG markup, shared by web and iOS.
 */
export const icons = {
  home: "<path d=\"M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z\"/>",
  search: "<circle cx=\"11\" cy=\"11\" r=\"6.5\"/><path d=\"m20 20-4.2-4.2\"/>",
  library: "<path d=\"M5 4h3v16H5zM10.5 4h3v16h-3zM16 5.2l2.9-.8 3.6 15.4-2.9.8z\"/>",
  moon: "<path d=\"M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z\"/>",
  play: "<path d=\"M8 5.5v13l11-6.5z\" fill=\"currentColor\" stroke=\"none\"/>",
  pause: "<path d=\"M8 5h3v14H8zM13 5h3v14h-3z\" fill=\"currentColor\" stroke=\"none\"/>",
  back15: "<path d=\"M4 12a8 8 0 1 0 2.4-5.7\"/><path d=\"M4 4v4h4\"/><text x=\"12\" y=\"15.2\" font-size=\"6.6\" font-family=\"Inter\" font-weight=\"800\" text-anchor=\"middle\" fill=\"currentColor\" stroke=\"none\">15</text>",
  fwd15: "<path d=\"M20 12a8 8 0 1 1-2.4-5.7\"/><path d=\"M20 4v4h-4\"/><text x=\"12\" y=\"15.2\" font-size=\"6.6\" font-family=\"Inter\" font-weight=\"800\" text-anchor=\"middle\" fill=\"currentColor\" stroke=\"none\">15</text>",
  headphones: "<path d=\"M4 15v-3a8 8 0 0 1 16 0v3\"/><rect x=\"3.5\" y=\"14\" width=\"4\" height=\"6.5\" rx=\"1.5\"/><rect x=\"16.5\" y=\"14\" width=\"4\" height=\"6.5\" rx=\"1.5\"/>",
  book: "<path d=\"M12 7c-2-1.6-5-2-8-1.2V19c3-.8 6-.4 8 1.2 2-1.6 5-2 8-1.2V5.8c-3-.8-6-.4-8 1.2zM12 7v13\"/>",
  download: "<path d=\"M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14\"/>",
  check: "<path d=\"m5 12.5 4.5 4.5L19 7.5\"/>",
  chevL: "<path d=\"m15 5-7 7 7 7\"/>",
  chevR: "<path d=\"m9 5 7 7-7 7\"/>",
  chevD: "<path d=\"m6 9 6 6 6-6\"/>",
  more: "<circle cx=\"5.5\" cy=\"12\" r=\"1.3\" fill=\"currentColor\"/><circle cx=\"12\" cy=\"12\" r=\"1.3\" fill=\"currentColor\"/><circle cx=\"18.5\" cy=\"12\" r=\"1.3\" fill=\"currentColor\"/>",
  heart: "<path d=\"M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z\"/>",
  timer: "<circle cx=\"12\" cy=\"13\" r=\"7.5\"/><path d=\"M12 9.5V13l2.5 1.5M9.5 3h5\"/>",
  wifiOff: "<path d=\"M3 3l18 18M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 4.2-2.4M19 13a10 10 0 0 0-3-2M2 9.5a15 15 0 0 1 4.5-2.8M22 9.5A15 15 0 0 0 11 6\"/><circle cx=\"12\" cy=\"20\" r=\"1\" fill=\"currentColor\"/>",
  globe: "<circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M3.5 12h17M12 3.5c2.5 2.6 3.6 5.4 3.6 8.5s-1.1 5.9-3.6 8.5c-2.5-2.6-3.6-5.4-3.6-8.5S9.5 6.1 12 3.5z\"/>",
  text: "<path d=\"M5 6h14M5 10.5h14M5 15h9M5 19.5h6\"/>",
  speed: "<path d=\"M4.5 16a8 8 0 1 1 15 0\"/><path d=\"m12 13 4-4\"/>",
  bell: "<path d=\"M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5h4\"/>",
  user: "<circle cx=\"12\" cy=\"8.5\" r=\"3.8\"/><path d=\"M4.5 20a7.5 7.5 0 0 1 15 0\"/>",
} as const;

export type IconName = keyof typeof icons;
