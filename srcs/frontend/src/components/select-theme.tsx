"use client";

import { useAccent } from "@/components/accent-provider";

const ACCENT_THEMES = [
  { id: "rose",       label: "Rose",       color: "#e11d48" },
  { id: "pink",       label: "Pink",       color: "#db2777" },
  { id: "fuchsia",    label: "Fuchsia",    color: "#c026d3" },
  { id: "purple",     label: "Purple",     color: "#9333ea" },
  { id: "violet",     label: "Violet",     color: "#7c3aed" },
  { id: "indigo",     label: "Indigo",     color: "#4f46e5" },
  { id: "blue",       label: "Blue",       color: "#2563eb" },
  { id: "light-blue", label: "Light Blue", color: "#0284c7" },
  { id: "cyan",       label: "Cyan",       color: "#0891b2" },
  { id: "teal",       label: "Teal",       color: "#0d9488" },
  { id: "emerald",    label: "Emerald",    color: "#059669" },
  { id: "green",      label: "Green",      color: "#16a34a" },
  { id: "lime",       label: "Lime",       color: "#65a30d" },
  { id: "yellow",     label: "Yellow",     color: "#ca8a04" },
  { id: "amber",      label: "Amber",      color: "#d97706" },
  { id: "orange",     label: "Orange",     color: "#ea580c" },
  { id: "red",        label: "Red",        color: "#dc2626" },
] as const;

export function SelectTheme() {
  const { accent, setAccent } = useAccent();

  return (
    <div className="flex flex-wrap gap-2">
      {ACCENT_THEMES.map((t) => (
        <button
          key={t.id}
          type="button"
          title={t.label}
          aria-label={t.label}
          aria-pressed={accent === t.id}
          onClick={() => setAccent(t.id)}
          className="size-6 rounded-full ring-offset-2 transition-shadow aria-pressed:ring-2"
          style={{
            backgroundColor: t.color,
            // ring color matches the swatch so it looks intentional
            ["--tw-ring-color" as string]: t.color,
          }}
        />
      ))}
    </div>
  );
}
