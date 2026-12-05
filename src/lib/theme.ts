/**
 * Light and dark themes for the public site. Dark is the default. A visitor's
 * choice is kept in localStorage under THEME_KEY. The CMS is always dark.
 */
export type Theme = "light" | "dark";

export const THEME_KEY = "nl-theme";
export const THEME_COLORS: Record<Theme, string> = { dark: "#050505", light: "#f5f5f5" };

/**
 * Runs in <head> before the page paints, so a light-theme visitor never sees
 * a dark flash. Kept tiny and dependency-free on purpose.
 */
export const THEME_SCRIPT = `(function(){var d=document.documentElement,t="dark";try{if(localStorage.getItem("${THEME_KEY}")==="light")t="light"}catch(e){}if(location.pathname.indexOf("/admin")===0)t="dark";d.setAttribute("data-theme",t);var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",t==="light"?"${THEME_COLORS.light}":"${THEME_COLORS.dark}")})();`;
