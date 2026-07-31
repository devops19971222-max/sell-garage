"use client";

import {
  applyPortalTheme,
  getStoredPortalTheme,
  persistPortalTheme,
  type PortalTheme,
} from "@/lib/portal-theme";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type PortalThemeContextValue = {
  theme: PortalTheme;
  setTheme: (theme: PortalTheme) => void;
  toggleTheme: () => void;
};

const PortalThemeContext = createContext<PortalThemeContextValue | null>(null);

export function PortalThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<PortalTheme>("light");

  useEffect(() => {
    const initial = getStoredPortalTheme();
    setThemeState(initial);
    applyPortalTheme(initial);
  }, []);

  const setTheme = useCallback((next: PortalTheme) => {
    setThemeState(next);
    persistPortalTheme(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((current) => {
      const next: PortalTheme = current === "dark" ? "light" : "dark";
      persistPortalTheme(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      toggleTheme,
    }),
    [setTheme, theme, toggleTheme],
  );

  return <PortalThemeContext.Provider value={value}>{children}</PortalThemeContext.Provider>;
}

export function usePortalTheme() {
  const context = useContext(PortalThemeContext);
  if (!context) {
    throw new Error("usePortalTheme must be used within PortalThemeProvider");
  }
  return context;
}
