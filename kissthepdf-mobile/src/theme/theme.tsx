import { createContext, useContext, useMemo } from "react";
import { useColorScheme } from "react-native";
import { usePrefs } from "@/lib/prefs";
import { DARK, LIGHT, type Palette } from "./tokens";

const ThemeContext = createContext<Palette>(LIGHT);

export function AppThemeProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  const { theme } = usePrefs();
  const scheme = theme === "system" ? (system === "dark" ? "dark" : "light") : theme;
  const palette = useMemo(() => (scheme === "dark" ? DARK : LIGHT), [scheme]);
  return <ThemeContext.Provider value={palette}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Palette {
  return useContext(ThemeContext);
}
