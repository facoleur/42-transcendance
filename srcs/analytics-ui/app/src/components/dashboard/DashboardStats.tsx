import type { SummaryResponse } from "../../api/analytics";
import StatCard from "../StatCard";

type DashboardStatsProps = {
  summary: SummaryResponse | null;
};

export default function DashboardStats({ summary }: DashboardStatsProps) {
  return (
    <div className="dashboard__grid dashboard__grid--stats">
      <StatCard
        label="Total messages"
        value={summary?.totals?.messages ?? "-"}
      />
      <StatCard
        label="Active users"
        value={summary?.totals?.activeUsers ?? "-"}
      />
      <StatCard
        label="Friend requests"
        value={summary?.totals?.friendRequests ?? "-"}
      />
    </div>
  );
}
