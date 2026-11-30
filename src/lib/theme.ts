export type Theme = "light" | "dark";

/** Where the theme selector saves the visitor's choice. Light is the default. */
export const THEME_STORAGE_KEY = "theme";

/**
 * Runs in <head> while the HTML is parsed, before the first paint, so a saved
 * dark choice never flashes light first. See the Next.js guide "Preventing
 * flash before hydration".
 */
export const themeScript = `(function(){try{if(localStorage.getItem("${THEME_STORAGE_KEY}")==="dark")document.documentElement.classList.add("dark")}catch(e){}})()`;
