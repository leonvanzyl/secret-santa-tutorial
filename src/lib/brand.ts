/**
 * The Candy Cane tokens as plain colour values, for the one place that can't
 * read CSS variables: generated preview images (opengraph-image). These mirror
 * the light-mode tokens in src/app/globals.css and DESIGN.md. Change them
 * together. Never import this into a page or component.
 */
export const brand = {
  background: "#fdf9f4", // --background
  foreground: "#281c1a", // --foreground
  primary: "#d01c29", // --primary
  secondary: "#e3f4e6", // --secondary
  secondaryForeground: "#124830", // --secondary-foreground
  mutedForeground: "#6e605b", // --muted-foreground
} as const;
