import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        "text-10",
        "text-12",
        "text-14",
        "text-16",
        "text-20",
        "text-24",
        "text-28",
        "text-32",
        "text-36",
        "text-40",
        "text-48",
        "text-56",
        "text-64",
        "text-72",
        "text-80",
        "text-88",
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getInitials(username: string) {
  return username
    ?.split(" ")
    .map((name) => name[0])
    .join("");
}
