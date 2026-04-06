import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import type { TopUsersResponse } from "../../../api/analytics";
import { CHART_TOOLTIP_STYLE } from "../../../lib/dashboard/dashboard.constants";
import ChartCard from "../../ChartCard";

type TopUsersChartProps = {
  items: TopUsersResponse["items"];
};

export default function TopUsersChart({ items }: TopUsersChartProps) {
  return (
    <ChartCard title="Top active users">
      <div className="dashboard__chart">
        <ResponsiveContainer>
          <BarChart data={items}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
            <XAxis dataKey="username" stroke="rgba(255,255,255,0.5)" />
            <YAxis stroke="rgba(255,255,255,0.5)" />
            <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
            <Bar
              dataKey="messages"
              fill="var(--accent)"
              radius={[10, 10, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
