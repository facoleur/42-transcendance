"use client";

import { Label } from "@/components/ui/typography";

export default function DiscoverSidebar() {
  return (
    <div className="flex flex-col gap-2 p-2">
      <Label.Sm>Discover Sidebar</Label.Sm>
      <div className="text-base-600 text-sm">Some sidebar</div>
    </div>
  );
}
