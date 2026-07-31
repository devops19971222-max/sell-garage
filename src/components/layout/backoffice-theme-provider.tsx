"use client";

import {
  applyBackofficeTheme,
  clearBackofficeThemeAttribute,
  getStoredBackofficeTheme,
  persistBackofficeTheme,
  type BackofficeTheme,
} from "@/lib/backoffice-theme";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type BackofficeThemeContextValue = {
  theme: BackofficeTheme;
  setTheme: (theme: BackofficeTheme) => void;
  toggleTheme: () => void;
};

const BackofficeThemeContext = createContext<BackofficeThemeContextValue | null>(null);

export function BackofficeThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<BackofficeTheme>("dark");

  useEffect(() => {
    const initial = getStoredBackofficeTheme();
    setThemeState(initial);
    applyBackofficeTheme(initial);

    return () => {
      clearBackofficeThemeAttribute();
    };
  }, []);

  const setTheme = useCallback((next: BackofficeTheme) => {
    setThemeState(next);
    persistBackofficeTheme(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((current) => {
      const next: BackofficeTheme = current === "dark" ? "light" : "dark";
      persistBackofficeTheme(next);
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

  return (
    <BackofficeThemeContext.Provider value={value}>{children}</BackofficeThemeContext.Provider>
  );
}

export function useBackofficeTheme() {
  const context = useContext(BackofficeThemeContext);
  if (!context) {
    throw new Error("useBackofficeTheme must be used within BackofficeThemeProvider");
  }
  return context;
}
