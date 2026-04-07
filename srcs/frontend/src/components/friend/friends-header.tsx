import { TabBar } from "@/components/friend/friend-list";
import { Label } from "@/components/ui/typography";

type FriendsHeaderProps<T extends string> = {
  title: string;
  tabs: readonly T[];
  activeTab: T;
  onTabChange: (tabId: T) => void;
  getTabLabel: (tab: T) => string;
  action?: React.ReactNode;
};

export function FriendsHeader<T extends string>({
  title,
  tabs,
  activeTab,
  onTabChange,
  getTabLabel,
  action,
}: FriendsHeaderProps<T>) {
  return (
    <div className="flex w-full flex-row items-center gap-1">
      <Label.Sm className="text-base-900 font-medium">{title}</Label.Sm>
      <div className="bg-base-300 ml-1 h-1 w-1 rounded-full" />
      <TabBar
        tabs={tabs.map((tab) => ({ id: tab, label: getTabLabel(tab) }))}
        activeTab={activeTab}
        onTabChange={(tabId) => onTabChange(tabId as T)}
      />
      {action}
    </div>
  );
}
