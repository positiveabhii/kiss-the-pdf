/**
 * Colour theme: Light, Dark or System.
 *
 * An explicit choice lives in localStorage and on <html data-theme="light|dark">;
 * "system" is the absence of both, in which case the CSS in globals.css follows
 * `prefers-color-scheme` on its own (so OS changes apply live, without script).
 */
export type ThemeChoice = "light" | "dark" | "system";

export const THEME_STORAGE_KEY = "kp-theme";

/** Page colours behind the browser chrome (`theme-color`); match --color-cream. */
export const THEME_COLOR = { light: "#fffbf2", dark: "#110e26" } as const;

/**
 * Runs inline in <head> before first paint so a stored choice never flashes
 * the other theme. Storage can throw (private mode, blocked cookies): then the
 * page simply follows the system.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

const listeners = new Set<() => void>();

function isExplicit(value: unknown): value is "light" | "dark" {
  return value === "light" || value === "dark";
}

function apply(choice: ThemeChoice) {
  const root = document.documentElement;
  if (choice === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", choice);
  for (const listener of listeners) listener();
}

/** The stored choice, or null when storage is unavailable. */
function readStored(): ThemeChoice | null {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return isExplicit(value) ? value : "system";
  } catch {
    return null;
  }
}

/** The current choice, read from the attribute the inline script / setTheme wrote. */
export function getTheme(): ThemeChoice {
  const value = document.documentElement.getAttribute("data-theme");
  return isExplicit(value) ? value : "system";
}

/** Server render and hydration cannot know the stored choice. */
export function getServerTheme(): ThemeChoice {
  return "system";
}

export function setTheme(choice: ThemeChoice) {
  try {
    if (choice === "system") localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, choice);
  } catch {
    // Storage unavailable: the choice still applies to this page view.
  }
  apply(choice);
}

/** For useSyncExternalStore; also keeps other tabs in step via the storage event. */
export function subscribeTheme(listener: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== THEME_STORAGE_KEY) return;
    apply(isExplicit(event.newValue) ? event.newValue : "system");
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  // Normally a no-op: the inline script already applied the stored choice. It
  // matters when the document was rendered on the client (e.g. an error page),
  // where inline scripts do not run.
  const stored = readStored();
  if (stored !== null && stored !== getTheme()) apply(stored);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}
