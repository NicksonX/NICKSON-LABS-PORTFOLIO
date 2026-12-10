export type Theme = "dark" | "light";

export const THEME_KEY = "nl-theme";
export const THEME_COLORS: Record<Theme, string> = { dark: "#0a0a0a", light: "#f4f4f2" };

/** Runs before first paint (inlined in <head>) so a saved light theme never flashes dark. */
export const themeScript = `try{if(localStorage.getItem("${THEME_KEY}")==="light"){document.documentElement.dataset.theme="light";var m=document.querySelector('meta[name="theme-color"]');if(m)m.content="${THEME_COLORS.light}"}}catch(e){}`;
