/**
 * Àlọ́ design tokens, shared by the iOS and web apps.
 * Source of truth: the Àlọ́ brand guidelines v1.0 (December 2026).
 */

export const colour = {
  /** Brand */
  night: "#1B1A3B",
  moon: "#F0B23A",
  clay: "#B9472F",
  palm: "#2F6B4F",
  paper: "#FBF8F3",
  sand: "#EFE7DA",
  /** Interface */
  ink: "#16151F",
  ink2: "#4A4753",
  ink3: "#6F6B76", // secondary text; passes AA on paper and card
  hairline: "rgba(22,21,31,0.10)",
  card: "#FFFFFF",
  fill: "#F1ECE3",
  moonHighlight: "#FBE7B5", // read-along sentence
  palmTint: "#E7F0EA",
} as const;

/** Dark appearance: night ground, paper text, moon stays the one warm accent. */
export const colourDark = {
  night: "#1B1A3B",
  moon: "#F0B23A",
  clay: "#E07A5F",
  palm: "#7FBF9A",
  paper: "#121124",
  sand: "#1B1A3B",
  ink: "#F3EFE6",
  ink2: "#C9C5D6",
  ink3: "#9C98AE",
  hairline: "rgba(243,239,230,0.12)",
  card: "#1D1C33",
  fill: "#26253F",
  moonHighlight: "#4A3B12",
  palmTint: "#1E3328",
} as const;

export type Colours = { [K in keyof typeof colour]: string };

export const font = {
  /** Stories, titles, the wordmark. Needs the Vietnamese subset for ẹ and ọ. */
  serif: "Fraunces",
  /** Interface. */
  sans: "Inter",
} as const;

/** Type scale in points/px (iOS sizes follow Apple's text styles). */
export const type = {
  largeTitle: { size: 32, weight: "600", family: "serif", lineHeight: 38 },
  title: { size: 24, weight: "600", family: "serif", lineHeight: 30 },
  headline: { size: 19, weight: "700", family: "sans", lineHeight: 24 },
  body: { size: 16, weight: "400", family: "sans", lineHeight: 23 },
  bodyStrong: { size: 16, weight: "600", family: "sans", lineHeight: 23 },
  callout: { size: 15, weight: "400", family: "sans", lineHeight: 21 },
  footnote: { size: 13, weight: "400", family: "sans", lineHeight: 18 },
  caption: { size: 11, weight: "600", family: "sans", lineHeight: 14 },
  reading: { size: 20, weight: "400", family: "serif", lineHeight: 32 },
} as const;

export const radius = { cover: 3, row: 12, card: 14, button: 12, pill: 999 } as const;
export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 20, xxl: 28, gutter: 20 } as const;

/** Motion: short and functional. Reduced motion removes decorative movement. */
export const motion = { fast: 200, base: 260, slow: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" } as const;

/** Minimum touch target in points (WCAG 2.2 / Apple HIG). */
export const touchTarget = 44;
