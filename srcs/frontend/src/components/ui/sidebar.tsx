"use client";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Label } from "@/components/ui/typography";
import { cn } from "@/lib/utils";
import { IconChevronRight } from "@tabler/icons-react";

type SidebarHeaderProps = {
  title: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
};

function SidebarHeader({ title, actions, className }: SidebarHeaderProps) {
  return (
    <div className={cn("flex items-center justify-between gap-2", className)}>
      <Label.Md className="font-medium">{title}</Label.Md>
      {actions && <div className="flex items-center gap-1">{actions}</div>}
    </div>
  );
}

type SidebarSectionProps = {
  title: string;
  children: React.ReactNode;
  /** Actions rendered beside the title, outside the collapse trigger */
  actions?: React.ReactNode;
  defaultOpen?: boolean;
  className?: string;
};

function SidebarSection({
  title,
  children,
  actions,
  defaultOpen = true,
  className,
}: SidebarSectionProps) {
  return (
    <Collapsible
      defaultOpen={defaultOpen}
      className={cn("flex flex-col gap-1", className)}
    >
      <div className="flex items-center gap-1">
        <CollapsibleTrigger className="group/collapsible text-base-600 hover:text-base-900 flex flex-1 items-center justify-between gap-2">
          <Label.Xs className="font-medium">{title}</Label.Xs>
          <IconChevronRight
            size={12}
            className="shrink-0 transition-transform duration-100 group-data-[state=open]/collapsible:rotate-90"
          />
        </CollapsibleTrigger>
        {actions}
      </div>
      <CollapsibleContent>{children}</CollapsibleContent>
    </Collapsible>
  );
}

export const Sidebar = {
  Header: SidebarHeader,
  Section: SidebarSection,
};
