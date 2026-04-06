import StatusBadge from "./StatusBadge";

type DashboardHeaderProps = {
  healthOk: boolean;
  realtimeConnected: boolean;
};

export default function DashboardHeader({
  healthOk,
  realtimeConnected,
}: DashboardHeaderProps) {
  return (
    <div className="dashboard-header">
      <div>
        <div className="dashboard-header__title">Analytics</div>
        <div className="dashboard-header__subtitle">
          Concord dashboard · dark analytics panel
        </div>
      </div>

      <div className="dashboard-header__badges">
        <StatusBadge ok={healthOk} text={healthOk ? "API up" : "API unknown"} />
        <StatusBadge
          ok={realtimeConnected}
          text={realtimeConnected ? "Realtime connected" : "Realtime disconnected"}
        />
      </div>
    </div>
  );
}
