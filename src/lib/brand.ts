/**
 * The Wrapped tokens as plain colour values, for the one place that can't
 * read CSS variables: generated preview images (opengraph-image). These mirror
 * the light-mode tokens in src/app/globals.css and DESIGN.md. Change them
 * together. Never import this into a page or component.
 */
export const brand = {
  stage: "#0d3f15", // --stage (Pine)
  stageGlow: "#1b612c", // --stage-glow
  onDark: "#ffffff", // --on-dark
  onDarkMuted: "#ffffffd9", // --on-dark-muted
  primary: "#d13434", // --primary (Santa red)
  gold: "#f19b34", // --gold
  kraft: "#ecd9b6", // --kraft
  kraftInk: "#2b1d0e", // --kraft-ink
  twine: "#a87447", // --twine
} as const;
