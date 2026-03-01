"use client";

import { IconMoon, IconSun } from "@tabler/icons-react";
import { useTheme } from "next-themes";

const MODES = [
  { id: "light", label: "Light", icon: IconSun },
  { id: "dark",  label: "Dark",  icon: IconMoon },
] as const;

export function SelectMode() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex gap-2">
      {MODES.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          aria-label={label}
          aria-pressed={theme === id}
          onClick={() => setTheme(id)}
          className="flex items-center gap-1.5 rounded px-3 py-1.5 text-sm transition-colors aria-pressed:bg-primary aria-pressed:text-primary-foreground"
        >
          <Icon size={16} />
          {label}
        </button>
      ))}
    </div>
  );
}
