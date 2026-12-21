/** Keyboard shortcuts for the book reader. */

export type ReaderAction =
  | "next"
  | "prev"
  | "first"
  | "last"
  | "fullscreen"
  | "music"
  | "theme"
  | "escape"
  | "goto"
  | "help"
  | "contents"
  | "bigger"
  | "smaller";

export interface KeyInput {
  key: string;
  shiftKey?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
}

/** The action for a key press, or null to let the browser have it. */
export function readerAction(e: KeyInput): ReaderAction | null {
  if (e.ctrlKey || e.metaKey || e.altKey) return null;
  const k = e.key;
  switch (k) {
    case "ArrowRight":
    case "PageDown":
    case "l":
    case "L":
      return "next";
    case "ArrowLeft":
    case "PageUp":
    case "h":
    case "H":
      return "prev";
    case " ":
    case "Spacebar":
      return e.shiftKey ? "prev" : "next";
    case "Home":
      return "first";
    case "End":
      return "last";
    case "f":
    case "F":
      return "fullscreen";
    case "m":
    case "M":
      return "music";
    case "t":
    case "T":
      return "theme";
    case "Escape":
      return "escape";
    case "g":
    case "G":
      return "goto";
    case "?":
      return "help";
    case "c":
    case "C":
      return "contents";
    case "+":
    case "=":
      return "bigger";
    case "-":
    case "_":
      return "smaller";
    default:
      return null;
  }
}

/** Shown in the shortcuts sheet. */
export const SHORTCUTS: { keys: string; does: string }[] = [
  { keys: "→  Space  PageDown  L", does: "Next page" },
  { keys: "←  Shift+Space  PageUp  H", does: "Previous page" },
  { keys: "Home / End", does: "First / last page" },
  { keys: "G", does: "Go to a page" },
  { keys: "C", does: "Contents" },
  { keys: "F", does: "Focus mode (full screen)" },
  { keys: "M", does: "Focus music on / off" },
  { keys: "T", does: "Next theme" },
  { keys: "+ / −", does: "Bigger / smaller text (EPUB, TXT)" },
  { keys: "Esc", does: "Close a panel, leave full screen" },
  { keys: "?", does: "This list" },
];
