"use client";

import { createContext, useContext, useEffect, useState } from "react";

const DEFAULT_ACCENT = "violet";
const STORAGE_KEY = "accent-theme";

type AccentContextValue = {
  accent: string;
  setAccent: (accent: string) => void;
};

const AccentContext = createContext<AccentContextValue>({
  accent: DEFAULT_ACCENT,
  setAccent: () => {},
});

export function AccentProvider({ children }: { children: React.ReactNode }) {
  const [accent, setAccentState] = useState(DEFAULT_ACCENT);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) ?? DEFAULT_ACCENT;
    setAccentState(stored);
    document.documentElement.setAttribute("data-accent", stored);
  }, []);

  const setAccent = (value: string) => {
    setAccentState(value);
    localStorage.setItem(STORAGE_KEY, value);
    document.documentElement.setAttribute("data-accent", value);
  };

  return (
    <AccentContext.Provider value={{ accent, setAccent }}>
      {children}
    </AccentContext.Provider>
  );
}

export function useAccent() {
  return useContext(AccentContext);
}
